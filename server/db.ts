import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";
import { log } from "./vite";
import { config } from "@shared/config";

// Configure WebSocket for Neon
neonConfig.webSocketConstructor = ws;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// Pool configuration based on environment
const poolConfig = {
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: config.NODE_ENV === 'production' ? 10000 : 5000, // Longer timeout in prod
  idleTimeoutMillis: config.NODE_ENV === 'production' ? 60000 : 30000, // Longer idle timeout in prod
  max: config.NODE_ENV === 'production' ? 50 : 20, // More connections in prod
  maxUses: config.NODE_ENV === 'production' ? 10000 : 7500,
  keepAlive: true,
  keepAliveInitialDelayMillis: 10000
};

// Initialize connection pool with environment-specific configuration
export const pool = new Pool(poolConfig);

// Add event listeners for connection lifecycle
pool.on('connect', () => {
  log(`New client connected to database (${config.NODE_ENV} environment)`, 'db');
});

pool.on('error', (err) => {
  log(`Database error (${config.NODE_ENV}): ${err.message}`, 'db');
  // Attempt to reconnect on error
  setTimeout(() => {
    log('Attempting to reconnect to database...', 'db');
    pool.connect();
  }, config.NODE_ENV === 'production' ? 10000 : 5000); // Longer retry delay in prod
});

pool.on('remove', () => {
  log('Client removed from pool', 'db');
});

// Initialize Drizzle with environment-specific configuration
export const db = drizzle(pool, { 
  schema,
  logger: config.NODE_ENV === 'development' ? {
    logQuery: (query: string, params: unknown[]) => {
      log(`Query: ${query}`, 'db');
      if (params.length) log(`Params: ${JSON.stringify(params)}`, 'db');
    }
  } : undefined
});

// Helper function for controlled schema updates
export async function performSafeMigration(migrationFn: () => Promise<void>) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    log(`Starting schema migration in ${config.NODE_ENV} environment...`, 'db');

    await migrationFn();

    await client.query('COMMIT');
    log('Schema migration completed successfully', 'db');
  } catch (error) {
    await client.query('ROLLBACK');
    log(`Schema migration failed: ${error instanceof Error ? error.message : 'Unknown error'}`, 'db');
    throw error;
  } finally {
    client.release();
  }
}
import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";
import { log } from "./vite";

// Configure WebSocket for Neon
neonConfig.webSocketConstructor = ws;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// Initialize connection pool with improved configuration and error handling
export const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 5000, // 5 seconds timeout
  idleTimeoutMillis: 30000, // Close idle connections after 30 seconds
  max: 20, // Maximum number of clients in the pool
  maxUses: 7500, // Number of times a client can be used before being recycled
  keepAlive: true, // Keep connections alive
  keepAliveInitialDelayMillis: 10000 // Initial delay before sending keepalive packets
});

// Add event listeners for connection lifecycle
pool.on('connect', () => {
  log('New client connected to database', 'db');
});

pool.on('error', (err) => {
  log(`Database error: ${err.message}`, 'db');
  // Attempt to reconnect on error
  setTimeout(() => {
    log('Attempting to reconnect to database...', 'db');
    pool.connect();
  }, 5000);
});

pool.on('remove', () => {
  log('Client removed from pool', 'db');
});

// Initialize Drizzle with improved error handling
export const db = drizzle(pool, { 
  schema,
  // Add logger for development debugging
  logger: process.env.NODE_ENV === 'development' ? {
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
    log('Starting schema migration...', 'db');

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
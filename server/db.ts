import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";
import { log } from "./vite";

neonConfig.webSocketConstructor = ws;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// Initialize connection pool with logging
export const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 5000,
  idleTimeoutMillis: 30000,
  max: 20
});

// Add event listeners for connection lifecycle
pool.on('connect', () => {
  log('New client connected to database', 'db');
});

pool.on('error', (err) => {
  log(`Database error: ${err.message}`, 'db');
});

// Initialize Drizzle with logging wrapper
const logQuery = (sql: string, params: any[]) => {
  log(`Executing query: ${sql}`, 'db');
  if (params.length) {
    log(`Parameters: ${JSON.stringify(params)}`, 'db');
  }
};

export const db = drizzle(
  { client: pool, schema },
  {
    logger: {
      logQuery
    }
  }
);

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
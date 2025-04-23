import { drizzle } from 'drizzle-orm/neon-serverless';
import { Pool } from '@neondatabase/serverless';
import { migrate } from 'drizzle-orm/neon-serverless/migrator';
import * as schema from './shared/schema.js';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool, { schema });

async function main() {
  console.log('Running migration...');
  
  // Add notification recipients table to track who gets matrimonial notifications
  const createTableSQL = `
    CREATE TABLE IF NOT EXISTS notification_recipients (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      phone VARCHAR(15) NOT NULL UNIQUE,
      is_active BOOLEAN DEFAULT TRUE,
      notification_type VARCHAR(20) DEFAULT 'matrimonial',
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );
  `;
  
  // Add default phone number
  const insertDefaultSQL = `
    INSERT INTO notification_recipients (name, phone)
    VALUES ('Default Admin', '9429427319')
    ON CONFLICT (phone) DO NOTHING;
  `;
  
  try {
    await pool.query(createTableSQL);
    console.log('Notification recipients table created successfully');
    
    await pool.query(insertDefaultSQL);
    console.log('Default notification recipient added');
    
    console.log('Migration completed successfully');
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    await pool.end();
  }
}

main();

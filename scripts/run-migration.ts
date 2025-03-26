// Create database schema script
import { drizzle } from 'drizzle-orm/neon-serverless';
import { migrate } from 'drizzle-orm/neon-serverless/migrator';
import { Pool } from '@neondatabase/serverless';
import { members } from '../shared/schema';
import { sql } from 'drizzle-orm';

async function runMigration() {
  try {
    console.log('Starting database migration...');
    
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL environment variable is not set');
    }
    
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    const db = drizzle(pool);
    
    // Check if members table exists
    try {
      const tableExists = await db.execute(sql`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public'
          AND table_name = 'members'
        );
      `);
      
      const exists = tableExists[0]?.exists === true;
      
      if (exists) {
        console.log('Members table already exists');
      } else {
        // Create members table manually
        console.log('Creating members table...');
        await db.execute(sql`
          CREATE TABLE IF NOT EXISTS members (
            id SERIAL PRIMARY KEY,
            "serialNumber" INTEGER NOT NULL,
            name TEXT NOT NULL,
            address TEXT,
            village TEXT,
            taluka TEXT,
            district TEXT,
            pincode TEXT,
            "mobileNumber" TEXT,
            "educationDetail" TEXT,
            "jobBusiness" TEXT,
            "dateOfBirth" TIMESTAMP,
            "bloodGroup" TEXT,
            email TEXT,
            "createdAt" TIMESTAMP DEFAULT NOW()
          );
        `);
        console.log('Members table created successfully');
      }
    } catch (error) {
      console.error('Error checking/creating members table:', error);
    }
    
    console.log('Migration completed successfully!');
    await pool.end();
    
  } catch (error) {
    console.error('Error during migration:', error);
  }
}

// Execute the migration
runMigration().catch(console.error);
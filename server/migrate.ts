import { migrate } from "drizzle-orm/postgres-js/migrator";
import { db } from "./db";
import { log } from "./vite";

async function runMigration() {
  try {
    log("Starting database migration...", "db");

    // Add isPending column and set initial states
    await db.execute(`
      -- Add isPending column if it doesn't exist
      DO $$ 
      BEGIN 
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'matrimonial_profiles' 
          AND column_name = 'is_pending'
        ) THEN
          ALTER TABLE matrimonial_profiles 
          ADD COLUMN is_pending BOOLEAN NOT NULL DEFAULT true;
        END IF;
      END $$;

      -- Update existing profiles to have correct workflow states
      UPDATE matrimonial_profiles 
      SET is_pending = CASE 
        WHEN is_approved = false AND is_rejected = false THEN true
        ELSE false
      END;

      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        role TEXT NOT NULL DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS donors (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        blood_type VARCHAR(10) NOT NULL,
        contact VARCHAR(15) NOT NULL,
        location TEXT NOT NULL,
        age TEXT NOT NULL,
        sex VARCHAR(1) NOT NULL,
        last_donation TEXT,
        is_active BOOLEAN NOT NULL DEFAULT true
      );

      CREATE TABLE IF NOT EXISTS matrimonial_profiles (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        gender VARCHAR(1) NOT NULL,
        birth_date DATE NOT NULL,
        birth_time TIME,
        height TEXT NOT NULL,
        weight TEXT,
        blood_group VARCHAR(10),
        is_vegetarian BOOLEAN DEFAULT false,
        education TEXT NOT NULL,
        occupation TEXT NOT NULL,
        income TEXT NOT NULL,
        location TEXT NOT NULL,
        marital_status TEXT NOT NULL,
        about TEXT NOT NULL,
        expectations TEXT,
        father_name TEXT,
        father_occupation TEXT,
        mother_name TEXT,
        mother_occupation TEXT,
        siblings JSONB[],
        profile_photo TEXT,
        photos TEXT[],
        contact VARCHAR(15) NOT NULL UNIQUE,
        email TEXT NOT NULL UNIQUE,
        is_active BOOLEAN DEFAULT true,
        is_approved BOOLEAN DEFAULT false,
        is_rejected BOOLEAN DEFAULT false,
        is_visible BOOLEAN DEFAULT true,
        admin_comment TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        user_id INTEGER REFERENCES users(id),
        is_pending BOOLEAN NOT NULL DEFAULT true
      );

      CREATE TABLE IF NOT EXISTS system_settings (
        id SERIAL PRIMARY KEY,
        key TEXT NOT NULL UNIQUE,
        value TEXT NOT NULL,
        description TEXT,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_by INTEGER REFERENCES users(id)
      );

      CREATE TABLE IF NOT EXISTS profile_views (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id),
        profile_id INTEGER NOT NULL REFERENCES matrimonial_profiles(id),
        viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Insert default profile view limit if it doesn't exist
    await db.execute(`
      INSERT INTO system_settings (key, value, description)
      VALUES ('profile_view_limit', '3', 'Maximum number of profiles a user can view')
      ON CONFLICT (key) DO NOTHING;
    `);

    log("Database migration completed successfully", "db");
  } catch (error) {
    log(`Migration failed: ${error instanceof Error ? error.message : 'Unknown error'}`, "db");
    process.exit(1);
  }
}

// Run migration if this is the main module
if (import.meta.url === new URL(import.meta.url).href) {
  runMigration().then(() => process.exit(0));
}
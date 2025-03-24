import { migrate } from "drizzle-orm/postgres-js/migrator";
import { db } from "./db";
import { log } from "./vite";

async function runMigration() {
  try {
    log("Starting database migration...", "db");

    await db.execute(`
      -- Create or update tables with simplified structure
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
        is_visible BOOLEAN DEFAULT false,
        admin_comment TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        user_id INTEGER REFERENCES users(id)
      );
      
      CREATE TABLE IF NOT EXISTS members (
        id SERIAL PRIMARY KEY,
        name_guj TEXT,
        name_eng TEXT,
        father_name_guj TEXT,
        father_name_eng TEXT,
        surname_guj TEXT,
        surname_eng TEXT,
        address TEXT,
        mobile_no VARCHAR(15),
        phone_no VARCHAR(15),
        email TEXT,
        birth_date TEXT,
        blood_group VARCHAR(10),
        education TEXT,
        business TEXT,
        business_address TEXT,
        mother_name_guj TEXT,
        mother_name_eng TEXT,
        native_place TEXT,
        imported_from TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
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
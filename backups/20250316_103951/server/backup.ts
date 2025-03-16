import { db } from "./db";
import { donors, matrimonialProfiles } from "@shared/schema";
import * as XLSX from "xlsx";
import { writeFileSync, mkdirSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export async function backupData(operation?: string) {
  try {
    // Create backup directory if it doesn't exist
    const backupDir = join(dirname(__dirname), "backups");
    mkdirSync(backupDir, { recursive: true });

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const operationPrefix = operation ? `${operation}_` : '';

    // Backup donors
    const donorData = await db.select().from(donors);
    const donorWorkbook = XLSX.utils.book_new();
    const donorWorksheet = XLSX.utils.json_to_sheet(donorData);
    XLSX.utils.book_append_sheet(donorWorkbook, donorWorksheet, "Donors");

    const donorBackupPath = join(backupDir, `${operationPrefix}donors_${timestamp}.csv`);
    writeFileSync(donorBackupPath, XLSX.utils.sheet_to_csv(donorWorksheet));
    console.log(`Donors backup created at: ${donorBackupPath}`);

    // Backup matrimonial profiles
    const profileData = await db.select().from(matrimonialProfiles);
    const profileWorkbook = XLSX.utils.book_new();
    const profileWorksheet = XLSX.utils.json_to_sheet(profileData);
    XLSX.utils.book_append_sheet(profileWorkbook, profileWorksheet, "Profiles");

    const profileBackupPath = join(backupDir, `${operationPrefix}matrimonial_profiles_${timestamp}.csv`);
    writeFileSync(profileBackupPath, XLSX.utils.sheet_to_csv(profileWorksheet));
    console.log(`Matrimonial profiles backup created at: ${profileBackupPath}`);

    return {
      success: true,
      donorBackupPath,
      profileBackupPath,
      timestamp
    };
  } catch (error) {
    console.error("Backup failed:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

// Helper function to create a backup before performing database operations
export async function createPreOperationBackup(operation: string) {
  console.log(`Creating backup before ${operation}...`);
  const backupResult = await backupData(`pre_${operation}`);

  if (!backupResult.success) {
    throw new Error(`Failed to create pre-operation backup for ${operation}: ${backupResult.error}`);
  }

  return backupResult;
}

// Run backup if this is the main module
if (import.meta.url === new URL(import.meta.url).href) {
  console.log("Running manual backup...");
  backupData().then((result) => {
    if (result.success) {
      console.log("Backup completed successfully");
      process.exit(0);
    } else {
      console.error("Backup failed:", result.error);
      process.exit(1);
    }
  });
}
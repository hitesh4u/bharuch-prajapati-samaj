import { db } from "./db";
import { donors, matrimonialProfiles } from "@shared/schema";
import * as XLSX from "xlsx";
import { writeFileSync, mkdirSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export async function backupData() {
  try {
    // Create backup directory if it doesn't exist
    const backupDir = join(dirname(__dirname), "backups");
    mkdirSync(backupDir, { recursive: true });

    const timestamp = new Date().toISOString().split('T')[0];

    // Backup donors
    const donorData = await db.select().from(donors);
    const donorWorkbook = XLSX.utils.book_new();
    const donorWorksheet = XLSX.utils.json_to_sheet(donorData);
    XLSX.utils.book_append_sheet(donorWorkbook, donorWorksheet, "Donors");

    const donorBackupPath = join(backupDir, `donors_${timestamp}.csv`);
    writeFileSync(donorBackupPath, XLSX.utils.sheet_to_csv(donorWorksheet));
    console.log(`Donors backup created at: ${donorBackupPath}`);

    // Backup matrimonial profiles
    const profileData = await db.select().from(matrimonialProfiles);
    const profileWorkbook = XLSX.utils.book_new();
    const profileWorksheet = XLSX.utils.json_to_sheet(profileData);
    XLSX.utils.book_append_sheet(profileWorkbook, profileWorksheet, "Profiles");

    const profileBackupPath = join(backupDir, `matrimonial_profiles_${timestamp}.csv`);
    writeFileSync(profileBackupPath, XLSX.utils.sheet_to_csv(profileWorksheet));
    console.log(`Matrimonial profiles backup created at: ${profileBackupPath}`);

    return true;
  } catch (error) {
    console.error("Backup failed:", error);
    return false;
  }
}

// Run backup if this is the main module
if (import.meta.url === new URL(import.meta.url).href) {
  // Run backup immediately
  backupData().then(() => {
    console.log("Backup completed");
    process.exit(0);
  }).catch((error) => {
    console.error("Backup failed:", error);
    process.exit(1);
  });
}
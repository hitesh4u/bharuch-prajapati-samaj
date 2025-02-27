import { donors, matrimonialProfiles } from "@shared/schema";
import { db } from "./db";
import * as XLSX from "xlsx";
import { readFileSync, mkdirSync, readdirSync, statSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from 'url';
import { eq, sql } from "drizzle-orm";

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
    console.log(`Found ${donorData.length} donors to backup`);

    const donorWorkbook = XLSX.utils.book_new();
    const donorWorksheet = XLSX.utils.json_to_sheet(donorData);
    XLSX.utils.book_append_sheet(donorWorkbook, donorWorksheet, "Donors");

    const donorBackupPath = join(backupDir, `${operationPrefix}donors_${timestamp}.xlsx`);
    XLSX.writeFile(donorWorkbook, donorBackupPath);
    console.log(`Donors backup created at: ${donorBackupPath}`);

    // Backup matrimonial profiles
    const profileData = await db.select().from(matrimonialProfiles);
    console.log(`Found ${profileData.length} profiles to backup`);

    const profileWorkbook = XLSX.utils.book_new();
    const profileWorksheet = XLSX.utils.json_to_sheet(profileData);
    XLSX.utils.book_append_sheet(profileWorkbook, profileWorksheet, "Profiles");

    const profileBackupPath = join(backupDir, `${operationPrefix}matrimonial_profiles_${timestamp}.xlsx`);
    XLSX.writeFile(profileWorkbook, profileBackupPath);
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

// Helper function to reset sequence
async function resetSequence(tableName: string, idColumn: string = 'id') {
  try {
    await db.execute(sql`
      SELECT setval(pg_get_serial_sequence('${sql.raw(tableName)}', '${sql.raw(idColumn)}'), 
        COALESCE((SELECT MAX(${sql.raw(idColumn)}) FROM ${sql.raw(tableName)}), 0) + 1, false);
    `);
    console.log(`Reset sequence for ${tableName}`);
  } catch (error) {
    console.error(`Error resetting sequence for ${tableName}:`, error);
  }
}

export async function restoreData(backupTimestamp?: string) {
  try {
    console.log("Starting data restoration...");

    // Create a backup before restoration
    const backupResult = await backupData('pre_restore');
    if (!backupResult.success) {
      console.warn("Failed to create pre-restore backup, but continuing with restore");
    }

    // First, get current data counts for verification
    const initialDonorCount = await db.select().from(donors).where(eq(donors.isActive, true));
    const initialProfileCount = await db.select().from(matrimonialProfiles).where(eq(matrimonialProfiles.isActive, true));
    console.log(`Initial counts - Active Donors: ${initialDonorCount.length}, Active Profiles: ${initialProfileCount.length}`);

    // Clear existing active data
    await db.update(donors).set({ isActive: false });
    await db.update(matrimonialProfiles).set({ isActive: false });
    console.log("Cleared existing data by setting records as inactive");

    let donorsFilePath;
    let profilesFilePath;

    // Find backup files with matching timestamp
    const backupDir = join(dirname(__dirname), "backups");
    const files = readdirSync(backupDir);

    const isFileCSV = (filename: string) => filename.toLowerCase().endsWith('.csv');
    const isFileXLSX = (filename: string) => filename.toLowerCase().endsWith('.xlsx');

    if (backupTimestamp) {
      donorsFilePath = files.find(f => f.includes(backupTimestamp) && (f.includes('donors') || f.includes('DONORS')));
      profilesFilePath = files.find(f => f.includes(backupTimestamp) && (f.includes('matrimonial_profiles') || f.includes('MATRIMONIAL')));

      if (!donorsFilePath || !profilesFilePath) {
        throw new Error(`Could not find backup files for timestamp ${backupTimestamp}`);
      }

      donorsFilePath = join(backupDir, donorsFilePath);
      profilesFilePath = join(backupDir, profilesFilePath);
    } else {
      // Use most recent backup files
      const backupFiles = files
        .filter(f => isFileCSV(f) || isFileXLSX(f))
        .sort((a, b) => {
          const statsA = statSync(join(backupDir, a));
          const statsB = statSync(join(backupDir, b));
          return statsB.mtime.getTime() - statsA.mtime.getTime();
        });

      const donorsFiles = backupFiles.filter(f => f.includes('donors') || f.includes('DONORS'));
      const profileFiles = backupFiles.filter(f => f.includes('matrimonial_profiles') || f.includes('MATRIMONIAL'));

      if (!donorsFiles.length || !profileFiles.length) {
        throw new Error("No backup files found");
      }

      donorsFilePath = join(backupDir, donorsFiles[0]);
      profilesFilePath = join(backupDir, profileFiles[0]);
    }

    console.log("Using backup files:", { donorsFilePath, profilesFilePath });

    // Process donors data
    console.log("Reading donors data...");
    const donorsContent = readFileSync(donorsFilePath);
    const donorsWorkbook = XLSX.read(donorsContent);
    const donorsSheet = donorsWorkbook.Sheets[donorsWorkbook.SheetNames[0]];
    const donorsData = XLSX.utils.sheet_to_json(donorsSheet);

    console.log(`Processing ${donorsData.length} donor records`);
    let donorsRestored = 0;
    for (const donor of donorsData) {
      try {
        // Remove id to let database auto-generate it
        const { id, ...donorWithoutId } = donor as any;
        await db.insert(donors).values({
          ...donorWithoutId,
          isActive: true
        })
        .onConflictDoNothing();
        donorsRestored++;
      } catch (error) {
        console.error("Error inserting donor:", error);
      }
    }
    console.log(`Successfully restored ${donorsRestored} donor records`);

    // Process matrimonial profiles data
    console.log("Reading matrimonial profiles data...");
    const profilesContent = readFileSync(profilesFilePath);
    const profilesWorkbook = XLSX.read(profilesContent);
    const profilesSheet = profilesWorkbook.Sheets[profilesWorkbook.SheetNames[0]];
    const profilesData = XLSX.utils.sheet_to_json(profilesSheet);

    console.log(`Processing ${profilesData.length} profile records`);
    let profilesRestored = 0;
    for (const profile of profilesData) {
      try {
        // Remove id to let database auto-generate it
        const { id, ...profileWithoutId } = profile as any;
        await db.insert(matrimonialProfiles).values({
          ...profileWithoutId,
          isActive: true
        })
        .onConflictDoNothing();
        profilesRestored++;
      } catch (error) {
        console.error("Error inserting profile:", error);
      }
    }
    console.log(`Successfully restored ${profilesRestored} profile records`);

    // Reset sequences
    await resetSequence('donors');
    await resetSequence('matrimonial_profiles');

    // Verify final counts
    const finalDonorCount = await db.select().from(donors).where(eq(donors.isActive, true));
    const finalProfileCount = await db.select().from(matrimonialProfiles).where(eq(matrimonialProfiles.isActive, true));

    console.log("Data restoration completed successfully");
    console.log(`Final counts - Active Donors: ${finalDonorCount.length}, Active Profiles: ${finalProfileCount.length}`);

    return true;
  } catch (error) {
    console.error("Error restoring data:", error);
    if (error instanceof Error) {
      console.error("Error details:", {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
    }
    return false;
  }
}

// Run restore if this is the main module
if (import.meta.url === new URL(import.meta.url).href) {
  console.log("Running manual restore...");
  restoreData().then((success) => {
    if (success) {
      console.log("Data restoration completed successfully");
      process.exit(0);
    } else {
      console.error("Data restoration failed");
      process.exit(1);
    }
  });
}
import { donors, matrimonialProfiles } from "@shared/schema";
import { db } from "./db";
import * as XLSX from "xlsx";
import { readFileSync, readdirSync, promises as fs } from "fs";
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { eq } from "drizzle-orm";
import type { Sibling } from "@shared/schema";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Add backup functionality
export async function backupDatabase() {
  try {
    console.log("Starting database backup...");

    // Create backups directory if it doesn't exist
    const backupsDir = join(dirname(__dirname), "backups");
    await fs.mkdir(backupsDir, { recursive: true });

    // Generate timestamp for backup files
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');

    // Backup donors
    const donorsData = await db.select().from(donors);
    const donorsWorkbook = XLSX.utils.book_new();
    const donorsWorksheet = XLSX.utils.json_to_sheet(donorsData);
    XLSX.utils.book_append_sheet(donorsWorkbook, donorsWorksheet, "Donors");

    const donorsBackupPath = join(backupsDir, `donors_${timestamp}.xlsx`);
    await XLSX.writeFile(donorsWorkbook, donorsBackupPath);

    // Backup matrimonial profiles
    const profilesData = await db.select().from(matrimonialProfiles);
    const profilesWorkbook = XLSX.utils.book_new();
    const profilesWorksheet = XLSX.utils.json_to_sheet(profilesData);
    XLSX.utils.book_append_sheet(profilesWorkbook, profilesWorksheet, "Profiles");

    const profilesBackupPath = join(backupsDir, `matrimonial_profiles_${timestamp}.xlsx`);
    await XLSX.writeFile(profilesWorkbook, profilesBackupPath);

    console.log("Database backup completed successfully");
    return timestamp;
  } catch (error) {
    console.error("Error creating backup:", error);
    throw error;
  }
}

// Rename restoreData to restoreDatabase and export it
export async function restoreDatabase(backupTimestamp?: string) {
  return await restoreData(backupTimestamp);
}

function validateDonorData(donor: any): boolean {
  return (
    donor.name &&
    donor.bloodType &&
    donor.contact?.toString().length >= 10 &&
    donor.location &&
    donor.age &&
    (donor.sex === 'M' || donor.sex === 'F')
  );
}

function validateSibling(sibling: any): sibling is Sibling {
  return (
    sibling &&
    typeof sibling.name === 'string' &&
    typeof sibling.occupation === 'string' &&
    typeof sibling.isMarried === 'boolean'
  );
}

function validateProfileData(profile: any): boolean {
  return (
    profile.name &&
    profile.gender &&
    profile.birthDate &&
    profile.education &&
    profile.occupation &&
    profile.income &&
    profile.location &&
    profile.maritalStatus &&
    profile.about &&
    profile.contact?.toString().length >= 10 &&
    profile.email?.includes('@')
  );
}

async function clearExistingData() {
  try {
    // Create a backup before clearing data
    await backupDatabase();

    // Set all records as inactive instead of deleting
    await db.update(donors).set({ isActive: false });
    await db.update(matrimonialProfiles).set({ isActive: false });
    console.log("Cleared existing data by setting records as inactive");
  } catch (error) {
    console.error("Error clearing existing data:", error);
    throw error;
  }
}

export async function restoreData(backupTimestamp?: string) {
  try {
    console.log("Starting data restoration...");

    // Create a backup before restoration
    await backupDatabase();

    // First, get current data counts for verification
    const initialDonorCount = await db.select().from(donors).where(eq(donors.isActive, true));
    const initialProfileCount = await db.select().from(matrimonialProfiles).where(eq(matrimonialProfiles.isActive, true));
    console.log(`Initial counts - Active Donors: ${initialDonorCount.length}, Active Profiles: ${initialProfileCount.length}`);

    // Clear existing active data
    await clearExistingData();

    let donorsFilePath;
    let profilesFilePath;

    if (backupTimestamp) {
      // Find backup files with matching timestamp
      const backupDir = join(dirname(__dirname), "backups");
      const files = readdirSync(backupDir);
      donorsFilePath = files.find(f => f.includes(backupTimestamp) && f.includes('donors'));
      profilesFilePath = files.find(f => f.includes(backupTimestamp) && f.includes('matrimonial_profiles'));

      if (!donorsFilePath || !profilesFilePath) {
        throw new Error(`Could not find backup files for timestamp ${backupTimestamp}`);
      }

      donorsFilePath = join(backupDir, donorsFilePath);
      profilesFilePath = join(backupDir, profilesFilePath);
    } else {
      // Use default files from attached_assets
      donorsFilePath = join(dirname(__dirname), "attached_assets/donors.csv");
      profilesFilePath = join(dirname(__dirname), "attached_assets/matrimonial_profiles.csv");
    }

    // Restore donors data
    console.log("Reading donors data from:", donorsFilePath);
    const donorsBuffer = readFileSync(donorsFilePath);
    const donorsWorkbook = XLSX.read(donorsBuffer);
    const donorsSheet = donorsWorkbook.Sheets[donorsWorkbook.SheetNames[0]];
    const donorsRows = XLSX.utils.sheet_to_json(donorsSheet);

    const cleanedDonors = donorsRows
      .map((row: any) => ({
        name: row["name"] || "",
        bloodType: row["blood_type"] || "",
        contact: row["contact"]?.toString() || "",
        location: row["location"] || "",
        age: row["age"]?.toString() || "",
        sex: (row["sex"] || "").toString().toUpperCase(),
        lastDonation: row["last_donation"] || null,
        isActive: true
      }))
      .filter(validateDonorData);

    if (cleanedDonors.length === 0) {
      throw new Error("No valid donor data found in CSV");
    }

    console.log(`Processing ${cleanedDonors.length} valid donor records`);

    // Insert donors in batches to handle large datasets
    const BATCH_SIZE = 50;
    for (let i = 0; i < cleanedDonors.length; i += BATCH_SIZE) {
      const batch = cleanedDonors.slice(i, i + BATCH_SIZE);
      await db.insert(donors).values(batch);
      console.log(`Restored donors batch ${Math.floor(i/BATCH_SIZE) + 1}/${Math.ceil(cleanedDonors.length/BATCH_SIZE)}`);
    }

    // Restore matrimonial profiles data
    console.log("Reading matrimonial profiles data from:", profilesFilePath);
    const profilesBuffer = readFileSync(profilesFilePath);
    const profilesWorkbook = XLSX.read(profilesBuffer);
    const profilesSheet = profilesWorkbook.Sheets[profilesWorkbook.SheetNames[0]];
    const profilesRows = XLSX.utils.sheet_to_json(profilesSheet);

    const cleanedProfiles = profilesRows
      .map((row: any) => {
        try {
          // Convert birth_date to SQL date format
          let birthDate: Date | null = null;
          try {
            birthDate = new Date(row["birth_date"]);
            // Check if date is valid
            if (isNaN(birthDate.getTime())) {
              console.warn(`Invalid birth date for profile ${row["name"]}: ${row["birth_date"]}`);
              return null;
            }
          } catch (error) {
            console.warn(`Error parsing birth date for profile ${row["name"]}: ${row["birth_date"]}`);
            return null;
          }

          // Parse siblings data if present
          let siblings: Sibling[] = [];
          if (row["siblings"]) {
            try {
              const parsedSiblings = JSON.parse(row["siblings"]);
              if (Array.isArray(parsedSiblings)) {
                siblings = parsedSiblings.filter(validateSibling);
              }
            } catch (error) {
              console.warn(`Error parsing siblings data for profile ${row["name"]}:`, error);
            }
          }

          // Parse photos array
          let photos: string[] = [];
          if (row["photos"]) {
            if (Array.isArray(row["photos"])) {
              photos = row["photos"];
            } else if (typeof row["photos"] === 'string') {
              photos = row["photos"].split(',').map(p => p.trim()).filter(Boolean);
            }
          }

          return {
            name: row["name"] || "",
            gender: row["gender"] || "",
            birthDate,
            birthTime: row["birth_time"] || null,
            height: row["height"] || "",
            education: row["education"] || "",
            occupation: row["occupation"] || "",
            income: row["income"] || "",
            location: row["location"] || "",
            maritalStatus: row["marital_status"] || "",
            about: row["about"] || "",
            expectations: row["expectations"] || "",
            contact: row["contact"]?.toString() || "",
            email: row["email"] || "",
            isActive: true,
            isApproved: row["is_approved"] === "true",
            isRejected: row["is_rejected"] === "true",
            isVisible: row["is_visible"] === "true",
            profilePhoto: row["profile_photo"] || null,
            photos,
            weight: row["weight"] || null,
            bloodGroup: row["blood_group"] || null,
            isVegetarian: row["is_vegetarian"] === "true",
            siblings
          };
        } catch (error) {
          console.error(`Error processing profile row:`, row, error);
          return null;
        }
      })
      .filter((profile): profile is NonNullable<typeof profile> =>
        profile !== null && validateProfileData(profile));

    if (cleanedProfiles.length === 0) {
      throw new Error("No valid profile data found in CSV");
    }

    console.log(`Processing ${cleanedProfiles.length} valid profile records`);

    // Insert profiles in batches with better error handling
    for (let i = 0; i < cleanedProfiles.length; i += BATCH_SIZE) {
      const batch = cleanedProfiles.slice(i, i + BATCH_SIZE);
      try {
        await db.insert(matrimonialProfiles).values(batch);
        console.log(`Restored profiles batch ${Math.floor(i/BATCH_SIZE) + 1}/${Math.ceil(cleanedProfiles.length/BATCH_SIZE)}`);
      } catch (error: any) {
        if (error.code === '23505') { // Unique constraint violation
          console.warn(`Found duplicate profiles in batch ${Math.floor(i/BATCH_SIZE) + 1}, attempting individual inserts...`);

          // Try to insert profiles one by one
          for (const profile of batch) {
            try {
              await db.insert(matrimonialProfiles).values(profile);
            } catch (profileError: any) {
              if (profileError.code === '23505') {
                console.warn(`Skipped duplicate profile: ${profile.name} (${profile.contact})`);
              } else {
                console.error(`Error inserting profile ${profile.name}:`, profileError);
              }
            }
          }
        } else {
          console.error(`Error inserting batch ${Math.floor(i/BATCH_SIZE) + 1}:`, error);
          throw error;
        }
      }
    }

    // Verify final counts
    const finalDonorCount = await db.select().from(donors).where(eq(donors.isActive, true));
    const finalProfileCount = await db.select().from(matrimonialProfiles).where(eq(matrimonialProfiles.isActive, true));

    console.log("Data restoration completed successfully");
    console.log(`Final counts - Active Donors: ${finalDonorCount.length}, Active Profiles: ${finalProfileCount.length}`);

    return true;
  } catch (error) {
    console.error("Error restoring data:", error);
    // Log detailed error information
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
  console.log("Running manual backup...");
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
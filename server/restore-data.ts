import { donors, matrimonialProfiles } from "@shared/schema";
import { db } from "./db";
import * as XLSX from "xlsx";
import { readFileSync } from "fs";
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { eq } from "drizzle-orm";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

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
    // Set all records as inactive instead of deleting
    await db.update(donors).set({ isActive: false });
    await db.update(matrimonialProfiles).set({ isActive: false });
    console.log("Cleared existing data by setting records as inactive");
  } catch (error) {
    console.error("Error clearing existing data:", error);
    throw error;
  }
}

async function restoreData() {
  try {
    console.log("Starting data restoration...");

    // First, get current data counts for verification
    const initialDonorCount = await db.select().from(donors).where(eq(donors.isActive, true)).execute();
    const initialProfileCount = await db.select().from(matrimonialProfiles).where(eq(matrimonialProfiles.isActive, true)).execute();
    console.log(`Initial counts - Active Donors: ${initialDonorCount.length}, Active Profiles: ${initialProfileCount.length}`);

    // Clear existing active data
    await clearExistingData();

    // Restore donors data
    const donorsBuffer = readFileSync(join(dirname(__dirname), "attached_assets/donors.csv"));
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
      console.log(`Restored donors batch ${i/BATCH_SIZE + 1}`);
    }
    console.log(`Restored ${cleanedDonors.length} donors`);

    // Restore matrimonial profiles data
    const profilesBuffer = readFileSync(join(dirname(__dirname), "attached_assets/matrimonial_profiles.csv"));
    const profilesWorkbook = XLSX.read(profilesBuffer);
    const profilesSheet = profilesWorkbook.Sheets[profilesWorkbook.SheetNames[0]];
    const profilesRows = XLSX.utils.sheet_to_json(profilesSheet);

    const cleanedProfiles = profilesRows
      .map((row: any) => ({
        name: row["name"] || "",
        gender: row["gender"] || "",
        birthDate: new Date(row["birth_date"]),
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
        photos: row["photos"]?.split(",") || [],
        weight: row["weight"] || null,
        bloodGroup: row["bloodGroup"] || null,
        isVegetarian: row["isVegetarian"] === "true" || false
      }))
      .filter(validateProfileData);

    if (cleanedProfiles.length === 0) {
      throw new Error("No valid profile data found in CSV");
    }

    console.log(`Processing ${cleanedProfiles.length} valid profile records`);

    // Insert profiles in batches
    for (let i = 0; i < cleanedProfiles.length; i += BATCH_SIZE) {
      const batch = cleanedProfiles.slice(i, i + BATCH_SIZE);
      try {
        await db.insert(matrimonialProfiles).values(batch);
        console.log(`Restored profiles batch ${i/BATCH_SIZE + 1}`);
      } catch (error: any) {
        if (error.code === '23505') {
          console.warn(`Skipping duplicate profile in batch ${i/BATCH_SIZE + 1} due to constraint violation`);
          // Insert profiles one by one to handle duplicates
          for (const profile of batch) {
            try {
              await db.insert(matrimonialProfiles).values(profile);
            } catch (profileError: any) {
              if (profileError.code === '23505') {
                console.warn(`Skipped duplicate profile: ${profile.name} (${profile.contact})`);
              } else {
                throw profileError;
              }
            }
          }
        } else {
          throw error;
        }
      }
    }
    console.log(`Restored matrimonial profiles`);

    // Verify final counts
    const finalDonorCount = await db.select().from(donors).where(eq(donors.isActive, true)).execute();
    const finalProfileCount = await db.select().from(matrimonialProfiles).where(eq(matrimonialProfiles.isActive, true)).execute();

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
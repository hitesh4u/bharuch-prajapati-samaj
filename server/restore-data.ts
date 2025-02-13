import { donors, matrimonialProfiles } from "@shared/schema";
import { db } from "./db";
import * as XLSX from "xlsx";
import { readFileSync } from "fs";
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function restoreData() {
  try {
    // Restore donors data
    const donorsBuffer = readFileSync(join(dirname(__dirname), "attached_assets/donors.csv"));
    const donorsWorkbook = XLSX.read(donorsBuffer);
    const donorsSheet = donorsWorkbook.Sheets[donorsWorkbook.SheetNames[0]];
    const donorsRows = XLSX.utils.sheet_to_json(donorsSheet);

    const cleanedDonors = donorsRows.map((row: any) => ({
      name: row["name"] || "",
      bloodType: row["blood_type"] || "",
      contact: row["contact"]?.toString() || "",
      location: row["location"] || "",
      age: row["age"]?.toString() || "",
      sex: (row["sex"] || "").toString().toUpperCase(),
      lastDonation: row["last_donation"] || null,
    }));

    await db.insert(donors).values(cleanedDonors);
    console.log(`Restored ${cleanedDonors.length} donors`);

    // Restore matrimonial profiles data
    const profilesBuffer = readFileSync(join(dirname(__dirname), "attached_assets/matrimonial_profiles.csv"));
    const profilesWorkbook = XLSX.read(profilesBuffer);
    const profilesSheet = profilesWorkbook.Sheets[profilesWorkbook.SheetNames[0]];
    const profilesRows = XLSX.utils.sheet_to_json(profilesSheet);

    const cleanedProfiles = profilesRows.map((row: any) => ({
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
      isActive: row["is_active"] === "true",
      isApproved: row["is_approved"] === "true",
      isRejected: row["is_rejected"] === "true",
      isVisible: row["is_visible"] === "true",
      profilePhoto: row["profile_photo"] || null,
      photos: row["photos"]?.split(",") || [],
    }));

    await db.insert(matrimonialProfiles).values(cleanedProfiles);
    console.log(`Restored ${cleanedProfiles.length} matrimonial profiles`);

    console.log("Data restored successfully");
    return true;
  } catch (error) {
    console.error("Error restoring data:", error);
    return false;
  }
}

restoreData();
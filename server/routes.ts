import type { Express } from "express";
import { createServer } from "http";
import { insertDonorSchema, searchDonorSchema } from "@shared/schema";
import { storage } from "./storage";
import multer from "multer";
import * as XLSX from "xlsx";

const upload = multer({ storage: multer.memoryStorage() });

function cleanName(name: string): string {
  const suffixesToRemove = [
    "PRAJAPATI SAMAJ BHARUCH",
    "PRAJAPATI SAMAJ EDUCATION AND CHERITABLE TRUST BHARUCH",
    "PRAJAPATI PRAJAPATI SAMAJ EDUCATION AND CHERITABLE TRUST BHARUCH"
  ];

  let cleanedName = name;
  for (const suffix of suffixesToRemove) {
    cleanedName = cleanedName.replace(suffix, "").trim();
  }
  return cleanedName;
}

function standardizeBloodType(bloodType: string): string {
  // Remove extra spaces and standardize format
  let cleaned = bloodType.trim().toUpperCase();

  // Convert "Ve" format to "+" format
  if (cleaned.includes("+ VE")) cleaned = cleaned.replace("+ VE", "+");
  if (cleaned.includes("- VE")) cleaned = cleaned.replace("- VE", "-");
  if (cleaned.includes("NEG")) cleaned = cleaned.replace("NEG", "-");

  // Remove any remaining spaces
  cleaned = cleaned.replace(/\s+/g, "");

  // Handle special case where there might be double +
  if (cleaned.includes("++")) cleaned = cleaned.replace("++", "+");

  return cleaned;
}

export function registerRoutes(app: Express) {
  app.get("/api/donors", async (req, res) => {
    const donors = await storage.getDonors();
    res.json(donors);
  });

  app.post("/api/donors/search", async (req, res) => {
    const result = searchDonorSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: "Invalid search criteria" });
    }
    const donors = await storage.searchDonors(result.data);
    res.json(donors);
  });

  app.post("/api/donors", async (req, res) => {
    const result = insertDonorSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: "Invalid donor data" });
    }
    const donor = await storage.createDonor(result.data);
    res.json(donor);
  });

  app.post("/api/donors/upload", upload.single("file"), async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    try {
      const workbook = XLSX.read(req.file.buffer);
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet);

      const donors = rows.map((row: any) => {
        // Add console.log to debug the parsing
        console.log("Processing row:", {
          rawBloodType: row["Blood Type"],
          standardizedBloodType: standardizeBloodType(row["Blood Type"] || ""),
          name: row["Name"],
          age: row["Age"],
          sex: row["Sex"]
        });

        return {
          name: cleanName(row["Name"] || ""),
          bloodType: standardizeBloodType(row["Blood Type"] || ""),
          contact: row["Mobile"]?.toString() || "",
          location: row["City"] || "",
          age: row["Age"]?.toString() || "",
          sex: (row["Sex"] || "").toString().toUpperCase(),
          lastDonation: null, // Not present in new Excel format
        };
      });

      const result = await storage.createManyDonors(donors);
      res.json(result);
    } catch (error) {
      console.error("Excel parsing error:", error);
      res.status(400).json({ error: "Invalid Excel file" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
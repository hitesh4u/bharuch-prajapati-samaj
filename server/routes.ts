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

function parseAgeSex(ageSex: string): { age: string; sex: string } {
  if (!ageSex) return { age: "", sex: "" };

  // Try to match patterns like "45 M" or "45M" or "45/M"
  const match = ageSex.match(/(\d+)\s*[\/\s]*([MF])/i);
  if (match) {
    return {
      age: match[1],
      sex: match[2].toUpperCase()
    };
  }
  return { age: "", sex: "" };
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
          ageSex: row["Age Sex"],
          bloodType: row["ABO-RH"],
          name: row["Name"]
        });

        const ageSexInfo = parseAgeSex(row["Age Sex"] || "");

        return {
          name: cleanName(row["Name"] || ""),
          bloodType: row["ABO-RH"] || "",
          contact: row["Mobile"]?.toString() || "",
          location: row["City"] || "",
          age: ageSexInfo.age,
          sex: ageSexInfo.sex,
          lastDonation: row["Last Donation"] || null,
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
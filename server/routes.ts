import type { Express } from "express";
import { createServer } from "http";
import { insertDonorSchema, searchDonorSchema } from "@shared/schema";
import { storage } from "./storage";
import multer from "multer";
import * as XLSX from "xlsx";

const upload = multer({ storage: multer.memoryStorage() });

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

      const donors = rows.map((row: any) => ({
        name: row.Name || "",
        bloodType: row["Blood Type"] || "",
        contact: row.Contact?.toString() || "",
        location: row.Location || "",
        age: row.Age?.toString() || "",
        lastDonation: row["Last Donation"] || "",
      }));

      const result = await storage.createManyDonors(donors);
      res.json(result);
    } catch (error) {
      res.status(400).json({ error: "Invalid Excel file" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

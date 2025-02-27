import type { Express } from "express";
import { createServer } from "http";
import {
  insertDonorSchema,
  searchDonorSchema,
  insertMatrimonialProfileSchema,
  searchMatrimonialProfileSchema,
  updateProfileVisibilitySchema,
  users
} from "@shared/schema";
import { storage } from "./storage";
import { db } from "./db";
import { eq } from "drizzle-orm";
import multer from "multer";
import * as XLSX from "xlsx";
import { z } from "zod";
import { restoreData } from "./restore-data";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { readdirSync, statSync } from "fs";


const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  }
});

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
  let cleaned = bloodType.trim().toUpperCase();
  if (cleaned.includes("+ VE")) cleaned = cleaned.replace("+ VE", "+");
  if (cleaned.includes("- VE")) cleaned = cleaned.replace("- VE", "-");
  if (cleaned.includes("NEG")) cleaned = cleaned.replace("NEG", "-");
  cleaned = cleaned.replace(/\s+/g, "");
  if (cleaned.includes("++")) cleaned = cleaned.replace("++", "+");
  return cleaned;
}

export function registerRoutes(app: Express) {
  // Blood Donor Routes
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
    res.json({
      donors,
      message: "For more details about blood donors, please contact: 9429427319"
    });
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
    const uploadedFile = req.file;
    if (!uploadedFile) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    try {
      const workbook = XLSX.read(uploadedFile.buffer);
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet);

      const donors = rows.map((row: any) => ({
        name: cleanName(row["Name"] || ""),
        bloodType: standardizeBloodType(row["Blood Type"] || ""),
        contact: row["Mobile"]?.toString() || "",
        location: row["City"] || "",
        age: row["Age"]?.toString() || "",
        sex: (row["Sex"] || "").toString().toUpperCase(),
        lastDonation: null,
        isActive: true
      }));

      const result = await storage.createManyDonors(donors);
      res.json(result);
    } catch (error) {
      console.error("Excel parsing error:", error);
      res.status(400).json({ error: "Invalid Excel file" });
    }
  });

  // Matrimonial Profile Routes
  app.get("/api/matrimonial/profiles", async (req, res) => {
    try {
      // Only return visible profiles for regular users
      const profiles = await storage.getMatrimonialProfiles();
      const visibleProfiles = profiles.filter(p => p.isVisible === true && p.isActive === true);
      console.log(`Filtering profiles: Total ${profiles.length}, Visible ${visibleProfiles.length}`);
      res.json(visibleProfiles);
    } catch (error) {
      console.error("Error fetching matrimonial profiles:", error);
      res.status(500).json({ error: "Failed to fetch profiles" });
    }
  });

  // Admin route to get all profiles
  app.get("/api/matrimonial/profiles/admin/all", async (req, res) => {
    try {
      const profiles = await storage.getAllProfiles();
      res.json(profiles);
    } catch (error) {
      console.error("Error fetching all profiles:", error);
      res.status(500).json({ error: "Failed to fetch profiles" });
    }
  });

  // New route for pending profiles
  app.get("/api/matrimonial/profiles/pending", async (req, res) => {
    const profiles = await storage.getPendingProfiles();
    res.json(profiles);
  });

  // New route for rejected profiles
  app.get("/api/matrimonial/profiles/rejected", async (req, res) => {
    const profiles = await storage.getRejectedProfiles();
    res.json(profiles);
  });

  app.post("/api/matrimonial/profiles/:id/visibility", async (req, res) => {
    const { id } = req.params;
    const profileId = parseInt(id);

    if (isNaN(profileId)) {
      return res.status(400).json({ error: "Invalid profile ID" });
    }

    const result = updateProfileVisibilitySchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: "Invalid visibility update data" });
    }

    try {
      const profile = await storage.updateProfileVisibility(profileId, result.data);
      if (!profile) {
        return res.status(404).json({ error: "Profile not found" });
      }
      res.json(profile);
    } catch (error: any) {
      console.error("Profile visibility update error:", error);
      res.status(500).json({
        error: error.message || "Failed to update profile visibility"
      });
    }
  });

  app.post("/api/matrimonial/profiles/:id/status", async (req, res) => {
    const { id } = req.params;
    const profileId = parseInt(id);

    if (isNaN(profileId)) {
      return res.status(400).json({ error: "Invalid profile ID" });
    }

    const result = updateProfileStatusSchema.safeParse(req.body); //updateProfileStatusSchema needs to be imported
    if (!result.success) {
      return res.status(400).json({ error: "Invalid status update data" });
    }

    try {
      const profile = await storage.updateProfileStatus(profileId, result.data);
      res.json(profile);
    } catch (error: any) {
      console.error("Profile status update error:", error);
      res.status(500).json({
        message: error.message || "Failed to update profile status"
      });
    }
  });

  app.get("/api/matrimonial/profiles/:id", async (req, res) => {
    const profile = await storage.getMatrimonialProfile(parseInt(req.params.id));
    if (!profile) {
      return res.status(404).json({ error: "Profile not found" });
    }
    res.json(profile);
  });

  app.post("/api/matrimonial/profiles", async (req, res) => {
    const result = insertMatrimonialProfileSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: "Invalid profile data" });
    }
    const profile = await storage.createMatrimonialProfile(result.data);
    res.json(profile);
  });

  app.post("/api/matrimonial/profiles/search", async (req, res) => {
    const result = searchMatrimonialProfileSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: "Invalid search criteria" });
    }
    const profiles = await storage.searchMatrimonialProfiles(result.data);
    res.json(profiles);
  });

  app.post("/api/matrimonial/profiles/:id/photo", upload.single("photo"), async (req, res) => {
    const uploadedFile = req.file;
    if (!uploadedFile) {
      return res.status(400).json({ error: "No photo uploaded" });
    }

    try {
      const photoUrl = `data:${uploadedFile.mimetype};base64,${uploadedFile.buffer.toString("base64")}`;
      const isProfilePhoto = req.body.isProfilePhoto === 'true';
      const profile = await storage.updateProfilePhoto(parseInt(req.params.id), photoUrl, isProfilePhoto);
      res.json(profile);
    } catch (error) {
      console.error("Photo upload error:", error);
      res.status(500).json({ error: "Failed to upload photo" });
    }
  });

  app.patch("/api/matrimonial/profiles/:id", async (req, res) => {
    const { id } = req.params;
    const profileId = parseInt(id);

    if (isNaN(profileId)) {
      return res.status(400).json({ error: "Invalid profile ID" });
    }

    const result = insertMatrimonialProfileSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: "Invalid profile data" });
    }

    try {
      const profile = await storage.updateMatrimonialProfile(profileId, result.data);
      res.json(profile);
    } catch (error: any) {
      console.error("Profile update error:", error);
      res.status(500).json({
        message: error.message || "Failed to update profile"
      });
    }
  });

  // Admin User Management Routes
  app.get("/api/admin/users", async (req, res) => {
    if (!req.isAuthenticated || req.user?.role !== "admin") {
      console.log("Unauthorized access attempt to admin users:", req.user);
      return res.status(403).json({ error: "Unauthorized" });
    }

    try {
      console.log("Fetching all users from database...");
      const allUsers = await db
        .select()
        .from(users)
        .orderBy(users.id);

      console.log("Found users:", allUsers.length);
      res.json(allUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  app.post("/api/admin/users/:id/:action", async (req, res) => {
    if (!req.isAuthenticated || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized" });
    }

    const userId = parseInt(req.params.id);
    const action = req.params.action;

    if (isNaN(userId)) {
      return res.status(400).json({ error: "Invalid user ID" });
    }

    try {
      let updateData = {};

      switch (action) {
        case "approve":
          updateData = { isApproved: true, isBlocked: false };
          break;
        case "reject":
          updateData = { isApproved: false };
          break;
        case "block":
          updateData = { isBlocked: true };
          break;
        case "unblock":
          updateData = { isBlocked: false };
          break;
        default:
          return res.status(400).json({ error: "Invalid action" });
      }

      const [updatedUser] = await db
        .update(users)
        .set(updateData)
        .where(eq(users.id, userId))
        .returning();

      if (!updatedUser) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json(updatedUser);
    } catch (error) {
      console.error(`Error ${action} user:`, error);
      res.status(500).json({ error: `Failed to ${action} user` });
    }
  });

  // Add backup restore endpoint
  app.post("/api/backups/:timestamp/restore", async (req, res) => {
    if (!req.isAuthenticated || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized" });
    }

    try {
      const success = await restoreData(req.params.timestamp);
      if (success) {
        res.json({ message: "Database restored successfully" });
      } else {
        res.status(500).json({ error: "Failed to restore database" });
      }
    } catch (error) {
      console.error("Error restoring database:", error);
      res.status(500).json({ error: "Failed to restore database" });
    }
  });

  app.get("/api/backups", async (req, res) => {
    if (!req.isAuthenticated || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized" });
    }

    try {
      // List all backup files in the backups directory
      const backupsDir = join(dirname(__dirname), "backups");
      const files = readdirSync(backupsDir);

      const backups = files
        .filter(file => file.endsWith('.xlsx'))
        .map(file => {
          const stats = statSync(join(backupsDir, file));
          return {
            filename: file,
            createdAt: stats.birthtime,
            size: stats.size
          };
        })
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

      res.json(backups);
    } catch (error) {
      console.error("Error listing backups:", error);
      res.status(500).json({ error: "Failed to list backups" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
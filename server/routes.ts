import type { Express } from "express";
import { createServer } from "http";
import { insertDonorSchema, searchDonorSchema, insertMatrimonialProfileSchema, searchMatrimonialProfileSchema, approveProfileSchema, User } from "@shared/schema";
import { storage } from "./storage";
import multer from "multer";
import * as XLSX from "xlsx";
import { promises as fs } from "fs";
import path from "path";
import { backupDatabase, restoreDatabase } from "./restore-data";

// Add Express.User interface extension
declare global {
  namespace Express {
    interface User extends User {
      id: number;
      role: string;
    }
  }
}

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
    const profiles = await storage.getMatrimonialProfiles();
    res.json(profiles);
  });

  app.get("/api/matrimonial/profiles/pending", async (req, res) => {
    // TODO: Add admin authentication middleware
    const profiles = await storage.getPendingMatrimonialProfiles();
    res.json(profiles);
  });

  app.get("/api/matrimonial/profiles/rejected", async (req, res) => {
    // TODO: Add admin authentication middleware
    const profiles = await storage.getRejectedMatrimonialProfiles();
    res.json(profiles);
  });

  app.get("/api/matrimonial/profiles/:id", async (req, res) => {
    const profile = await storage.getMatrimonialProfile(parseInt(req.params.id));
    if (!profile) {
      return res.status(404).json({ error: "Profile not found" });
    }

    // Check authentication
    if (!req.isAuthenticated() || !req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    // If user is admin or viewing their own profile, allow access
    if (req.user.role === "admin" || profile.userId === req.user.id) {
      return res.json(profile);
    }

    try {
      // Check if user has already viewed this profile
      const viewedProfiles = await storage.getViewedProfiles(req.user.id);
      if (viewedProfiles.includes(profile.id)) {
        return res.json(profile);
      }

      // Check view limit
      const viewLimit = parseInt(await storage.getSetting("profile_view_limit") ?? "3");
      const viewCount = await storage.getProfileViewCount(req.user.id);

      if (viewCount >= viewLimit) {
        return res.status(403).json({
          error: "Profile view limit reached",
          limit: viewLimit,
          viewCount
        });
      }

      // Track the new view
      await storage.trackProfileView({
        userId: req.user.id,
        profileId: profile.id
      });

      res.json(profile);
    } catch (error) {
      console.error("Error processing profile view:", error);
      res.status(500).json({ error: "Failed to process profile view" });
    }
  });

  app.post("/api/matrimonial/profiles", async (req, res) => {
    const result = insertMatrimonialProfileSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: "Invalid profile data" });
    }
    const profile = await storage.createMatrimonialProfile(result.data);
    res.json(profile);
  });

  app.post("/api/matrimonial/profiles/:id/approve", async (req, res) => {
    // TODO: Add admin authentication middleware
    const { id } = req.params;
    const result = approveProfileSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({ error: "Invalid approval data" });
    }

    try {
      const profile = await storage.approveProfile(
        parseInt(id),
        result.data.isApproved,
        result.data.adminComment
      );
      res.json(profile);
    } catch (error) {
      console.error("Profile approval error:", error);
      res.status(500).json({ error: "Failed to update profile approval status" });
    }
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

  app.post("/api/matrimonial/profiles/:id/visibility", async (req, res) => {
    // TODO: Add admin authentication middleware
    const { id } = req.params;
    const { isVisible } = req.body;

    if (typeof isVisible !== "boolean") {
      return res.status(400).json({ error: "Invalid visibility value" });
    }

    try {
      const profile = await storage.toggleProfileVisibility(parseInt(id), isVisible);
      res.json(profile);
    } catch (error) {
      console.error("Profile visibility update error:", error);
      res.status(500).json({ error: "Failed to update profile visibility" });
    }
  });

  app.get("/api/matrimonial/profiles/admin/all", async (req, res) => {
    // TODO: Add admin authentication middleware
    const profiles = await storage.getAllMatrimonialProfiles();
    res.json(profiles);
  });

  app.get("/api/matrimonial/profiles/archived", async (_req, res) => {
    try {
      const profiles = await storage.getArchivedProfiles();
      if (!profiles) {
        return res.status(200).json([]);
      }
      return res.status(200).json(profiles);
    } catch (error: any) {
      console.error("Error fetching archived profiles:", error);
      return res.status(500).json({ 
        message: "Internal server error",
        error: error.message 
      });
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

  app.delete("/api/matrimonial/profiles/:id", async (req, res) => {
    const { id } = req.params;
    const profileId = parseInt(id);

    if (isNaN(profileId)) {
      return res.status(400).json({ error: "Invalid profile ID" });
    }

    try {
      await storage.deleteProfile(profileId);
      res.sendStatus(200);
    } catch (error) {
      console.error("Profile deletion error:", error);
      res.status(500).json({ error: "Failed to delete profile" });
    }
  });


  // Fix the profile view limit routes
  app.get("/api/settings/profile-view-limit", async (req, res) => {
    const limit = await storage.getSetting("profile_view_limit");
    res.json({ limit: parseInt(limit ?? "3") }); // Default to 3 if not set
  });

  app.post("/api/settings/profile-view-limit", async (req, res) => {
    // Check if user is authenticated and is admin
    if (!req.user || req.user.role !== "admin") {
      return res.status(403).json({ error: "Only admins can update settings" });
    }

    const { limit } = req.body;
    if (typeof limit !== "number" || limit < 0) {
      return res.status(400).json({ error: "Invalid limit value" });
    }

    try {
      const setting = await storage.updateSetting(
        "profile_view_limit",
        limit.toString(),
        req.user.id
      );
      res.json(setting);
    } catch (error) {
      console.error("Error updating profile view limit:", error);
      res.status(500).json({ error: "Failed to update profile view limit" });
    }
  });

  // Add a route to get user's view statistics
  app.get("/api/matrimonial/profile-views/stats", async (req, res) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const viewLimit = parseInt(await storage.getSetting("profile_view-limit") ?? "3");
    const viewCount = await storage.getProfileViewCount(req.user.id);

    res.json({
      limit: viewLimit,
      used: viewCount,
      remaining: Math.max(0, viewLimit - viewCount)
    });
  });

  // Backup Management Routes
  app.get("/api/backups", async (_req, res) => {
    try {
      const backupsDir = path.join(process.cwd(), "backups");
      const files = await fs.readdir(backupsDir);

      const backups = await Promise.all(
        files.map(async (filename) => {
          const filePath = path.join(backupsDir, filename);
          const stats = await fs.stat(filePath);
          return {
            filename,
            createdAt: stats.birthtime.toISOString(),
            size: stats.size,
          };
        })
      );

      // Sort backups by creation date (newest first)
      backups.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      res.json(backups);
    } catch (error) {
      console.error("Error listing backups:", error);
      res.status(500).json({ error: "Failed to list backups" });
    }
  });

  app.post("/api/backups", async (_req, res) => {
    try {
      await backupDatabase();
      res.json({ message: "Backup created successfully" });
    } catch (error) {
      console.error("Backup creation error:", error);
      res.status(500).json({ error: "Failed to create backup" });
    }
  });

  app.post("/api/backups/:filename/restore", async (req, res) => {
    const { filename } = req.params;

    try {
      await restoreDatabase(filename);
      res.json({ message: "Database restored successfully" });
    } catch (error) {
      console.error("Database restoration error:", error);
      res.status(500).json({ error: "Failed to restore database" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
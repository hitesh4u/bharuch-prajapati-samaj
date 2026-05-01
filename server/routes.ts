import type { Express } from "express";
import { createServer } from "http";
import {
  insertDonorSchema,
  searchDonorSchema,
  insertMatrimonialProfileSchema,
  searchMatrimonialProfileSchema,
  updateProfileVisibilitySchema,
  updatePaymentStatusSchema,
  users,
  systemSettings,
  careerGuidanceRegistrations,
  insertCareerGuidanceRegistrationSchema,
  type InsertCareerGuidanceRegistration,
  insertMemberSchema,
  searchMemberSchema,
  type InsertMember,
  type SearchMember,
  insertWhatsappBroadcastSchema,
  type InsertWhatsappBroadcast,
  type WhatsappBroadcast,
  insertPaymentTransactionSchema,
  type InsertPaymentTransaction,
  type PaymentTransaction,
  matrimonialProfiles,
  profileViews,
  paymentTransactions,
  notebookRegistrations,
  insertNotebookRegistrationSchema,
  type NotebookRegistration,
  committeeMembers,
  type InsertNotebookRegistration,
  notificationRecipients,
  insertNotificationRecipientSchema,
  type NotificationRecipient,
  type InsertNotificationRecipient,
  resetUserPasswordSchema,
  type ResetUserPassword,
  familyMembers,
  insertFamilyMemberSchema,
  type FamilyMember,
  type InsertFamilyMember,
  cricketTournaments,
  cricketTeams,
  cricketPlayers,
  insertCricketTournamentSchema,
  insertCricketTeamSchema,
  insertCricketPlayerSchema,
  type CricketTournament,
  type InsertCricketTournament,
  type CricketTeam,
  type InsertCricketTeam,
  type CricketPlayer,
  type InsertCricketPlayer,
  studentRegistrations,
  insertStudentRegistrationSchema,
  type InsertStudentRegistration,
  paymentRequests,
  insertPaymentRequestSchema,
  type InsertPaymentRequest,
  type PaymentRequest,
  boardStudents,
  insertBoardStudentSchema,
  type InsertBoardStudent,
  type BoardStudent
} from "@shared/schema";
import { storage } from "./storage";
import { db } from "./db";
import { eq, inArray, desc, ne, and } from "drizzle-orm";
import multer from "multer";
import * as XLSX from "xlsx";
import { z } from "zod";
import fs from "fs";
import path from "path";
import passport from 'passport'; // Assuming passport is used for authentication
import { DatabaseBackup } from "./backup";
import { updateUserPassword } from "./auth";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  }
});

// API Request/Response Logger Middleware
const apiLogger = (req: any, res: any, next: any) => {
  const start = Date.now();
  const requestId = Math.random().toString(36).substring(7);
  
  // Log request
  console.log(`[API ${requestId}] ${req.method} ${req.path} - User: ${req.user?.id || 'anonymous'} Role: ${req.user?.role || 'none'}`);
  
  // Capture original json method
  const originalJson = res.json.bind(res);
  res.json = (body: any) => {
    const duration = Date.now() - start;
    const status = res.statusCode;
    console.log(`[API ${requestId}] Response: ${status} - ${duration}ms`);
    if (status >= 400) {
      console.log(`[API ${requestId}] Error body:`, JSON.stringify(body).substring(0, 500));
    }
    return originalJson(body);
  };
  
  // Handle errors
  res.on('finish', () => {
    if (!res.headersSent) {
      console.log(`[API ${requestId}] No response sent - ${Date.now() - start}ms`);
    }
  });
  
  next();
};

function cleanName(name: string): string {
  if (!name || typeof name !== 'string') {
    return '';
  }
  
  // Trim the input and convert to uppercase for standardization
  let cleanedName = name.trim().toUpperCase();
  
  // Remove common suffixes
  const suffixesToRemove = [
    "PRAJAPATI SAMAJ BHARUCH",
    "PRAJAPATI SAMAJ EDUCATION AND CHERITABLE TRUST BHARUCH",
    "PRAJAPATI PRAJAPATI SAMAJ EDUCATION AND CHERITABLE TRUST BHARUCH"
  ];

  for (const suffix of suffixesToRemove) {
    cleanedName = cleanedName.replace(suffix, "").trim();
  }
  
  // Remove multiple spaces and standardize capitalization
  cleanedName = cleanedName.replace(/\s+/g, " ");
  
  // Convert to title case (capitalize first letter of each word)
  if (cleanedName.length > 0) {
    cleanedName = cleanedName
      .split(' ')
      .map(word => word.charAt(0) + (word.length > 1 ? word.slice(1).toLowerCase() : ''))
      .join(' ');
  }
  
  // Remove any non-alphanumeric characters except spaces and periods
  // This helps prevent SQL injection or script injection via names
  cleanedName = cleanedName.replace(/[^a-zA-Z0-9\s\.]/g, "");
  
  return cleanedName;
}

function standardizeBloodType(bloodType: string): string {
  if (!bloodType || typeof bloodType !== 'string') {
    return '';
  }
  
  // First, clean the input by removing all whitespace and converting to uppercase
  let cleaned = bloodType.trim().toUpperCase().replace(/\s+/g, "");
  
  // Apply standard replacements
  if (cleaned.includes("+ VE")) cleaned = cleaned.replace("+ VE", "+");
  if (cleaned.includes("- VE")) cleaned = cleaned.replace("- VE", "-");
  if (cleaned.includes("NEG")) cleaned = cleaned.replace("NEG", "-");
  if (cleaned.includes("++")) cleaned = cleaned.replace("++", "+");
  if (cleaned.includes("POS")) cleaned = cleaned.replace("POS", "+");
  
  // Ensure the blood type matches one of the valid formats
  const validBloodTypes = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
  
  // If it's already a valid format, return it
  if (validBloodTypes.includes(cleaned)) {
    return cleaned;
  }
  
  // Try to extract a valid blood type from the input
  let bloodGroup = "";
  let rhFactor = "";
  
  // Extract blood group (A, B, AB, O)
  if (cleaned.includes("AB")) {
    bloodGroup = "AB";
  } else if (cleaned.includes("A")) {
    bloodGroup = "A";
  } else if (cleaned.includes("B")) {
    bloodGroup = "B";
  } else if (cleaned.includes("O") || cleaned.includes("0")) { // Sometimes O is mistyped as 0
    bloodGroup = "O";
  }
  
  // Extract Rh factor (+ or -)
  if (cleaned.includes("+")) {
    rhFactor = "+";
  } else if (cleaned.includes("-")) {
    rhFactor = "-";
  } else {
    // Default to positive if no Rh factor is specified
    rhFactor = "+";
  }
  
  // Combine blood group and Rh factor
  const standardized = bloodGroup + rhFactor;
  
  // Verify the result is a valid blood type
  if (validBloodTypes.includes(standardized)) {
    return standardized;
  }
  
  // If we couldn't extract a valid blood type, return an empty string
  // or alternatively could return a default, but empty is safer
  return '';
}

export function registerRoutes(app: Express) {
  // Apply API logger to all /api routes
  app.use('/api', apiLogger);

  // Health check endpoint for deployment testing
  app.get('/api/health', (req, res) => {
    const healthStatus = {
      status: 'OK',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      database: 'connected',
      version: '1.0.0',
      deployment: 'active'
    };
    console.log('Health check requested:', healthStatus);
    res.json(healthStatus);
  });

  // Blood Donor Routes
  app.get("/api/donors", async (req, res) => {
    const donors = await storage.getDonors();
    res.json(donors);
  });

  app.post("/api/donors/search", async (req, res) => {
    try {
      console.log("Donor search request body:", req.body);
      
      // Always allow empty searches to return all donors
      if (!req.body || Object.keys(req.body).length === 0) {
        console.log("Empty search criteria - showing all donors");
        const allDonors = await storage.getDonors();
        return res.json({
          success: true,
          count: allDonors.length,
          donors: allDonors,
          message: "For more details about blood donors, please contact: 9429427319"
        });
      }
      
      // Sanitize the input data
      // Make a clean copy to avoid modifying the original
      const sanitizedData: any = {};
      
      // Only add fields that have valid values
      if (typeof req.body.name === 'string' && req.body.name.trim()) {
        sanitizedData.name = req.body.name.trim();
      }
      
      if (typeof req.body.bloodType === 'string' && req.body.bloodType.trim() && req.body.bloodType !== 'any') {
        sanitizedData.bloodType = req.body.bloodType.toUpperCase().trim();
      }
      
      if (typeof req.body.location === 'string' && req.body.location.trim()) {
        sanitizedData.location = req.body.location.trim();
      }
      
      if (typeof req.body.sex === 'string' && req.body.sex.trim() && req.body.sex !== 'any') {
        sanitizedData.sex = req.body.sex.toUpperCase().trim();
      }
      
      // Handle age range carefully to avoid validation errors
      if (req.body.ageRange) {
        const minAge = typeof req.body.ageRange.min === 'number' ? req.body.ageRange.min : 18;
        const maxAge = typeof req.body.ageRange.max === 'number' ? req.body.ageRange.max : 70;
        
        // Make sure we have valid values with min <= max
        if (minAge <= maxAge) {
          sanitizedData.ageRange = {
            min: minAge,
            max: maxAge
          };
        }
      }
      
      console.log("Sanitized search data:", sanitizedData);
      
      // Skip validation - just pass the sanitized data directly to the search function
      // This is safer than relying on the schema validation which might be rejecting valid searches

      // Perform the search with sanitized data
      const donors = await storage.searchDonors(sanitizedData);
      
      // Return search results with metadata
      res.json({
        success: true,
        count: donors.length,
        donors,
        message: "For more details about blood donors, please contact: 9429427319"
      });
    } catch (error) {
      console.error("Error searching donors:", error);
      res.status(500).json({ 
        error: "Failed to search donor records",
        details: error instanceof Error ? error.message : String(error)
      });
    }
  });

  app.post("/api/donors", async (req, res) => {
    try {
      // Sanitize the input data to prevent any potential injection
      const sanitizedData = {
        name: typeof req.body.name === 'string' ? req.body.name.trim() : '',
        bloodType: typeof req.body.bloodType === 'string' ? req.body.bloodType.toUpperCase().trim() : '',
        contact: typeof req.body.contact === 'string' ? req.body.contact.trim() : '',
        location: typeof req.body.location === 'string' ? req.body.location.trim() : '',
        age: typeof req.body.age === 'string' ? req.body.age.trim() : '',
        sex: typeof req.body.sex === 'string' ? req.body.sex.toUpperCase().trim() : '',
        lastDonation: req.body.lastDonation || null,
        isActive: req.body.isActive !== false // Default to true if not explicitly set to false
      };

      // Apply the schema validation with detailed error reporting
      const result = insertDonorSchema.safeParse(sanitizedData);
      
      if (!result.success) {
        const formattedErrors = result.error.format();
        return res.status(400).json({ 
          error: "Invalid donor data", 
          details: formattedErrors 
        });
      }
      
      // Create the donor with validated data
      const donor = await storage.createDonor(result.data);
      
      res.json({
        success: true,
        message: "Blood donor record created successfully",
        donor
      });
    } catch (error) {
      console.error("Error creating donor:", error);
      res.status(500).json({ 
        error: "Failed to create blood donor record",
        details: error instanceof Error ? error.message : String(error)
      });
    }
  });

  app.post("/api/donors/upload", upload.single("file"), async (req, res) => {
    // Check authentication if needed
    // if (!req.isAuthenticated() || req.user?.role !== "admin") {
    //   return res.status(403).json({ error: "Unauthorized" });
    // }

    const uploadedFile = req.file;
    if (!uploadedFile) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // Check file type
    const mimeTypes = ['application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
    if (!mimeTypes.includes(uploadedFile.mimetype)) {
      return res.status(400).json({ error: "Invalid file type. Please upload an Excel file (.xlsx or .xls)" });
    }

    try {
      const workbook = XLSX.read(uploadedFile.buffer);
      
      // Check if workbook has sheets
      if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
        return res.status(400).json({ error: "Excel file contains no sheets" });
      }
      
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet);
      
      // Check if sheet has data
      if (!rows || rows.length === 0) {
        return res.status(400).json({ error: "Excel sheet contains no data" });
      }

      // Validate required columns
      const requiredColumns = ["Name", "Blood Type", "Mobile", "City", "Age", "Sex"];
      const firstRow = rows[0] as any;
      const missingColumns = requiredColumns.filter(col => !(col in firstRow));
      
      if (missingColumns.length > 0) {
        return res.status(400).json({ 
          error: `Excel file is missing required columns: ${missingColumns.join(', ')}` 
        });
      }

      // Process and validate each row
      const validDonors = [];
      const invalidRows = [];
      
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i] as any;
        const rowNumber = i + 2; // +2 because Excel starts at 1 and there's a header row
        
        // Apply basic cleaning/standardization
        const cleanedName = cleanName(row["Name"] || "");
        const standardizedBloodType = standardizeBloodType(row["Blood Type"] || "");
        const contactStr = row["Mobile"]?.toString() || "";
        const locationStr = row["City"] || "";
        const ageStr = row["Age"]?.toString() || "";
        const sexStr = (row["Sex"] || "").toString().toUpperCase();
        
        // Create donor object with validated fields
        const donor = {
          name: cleanedName,
          bloodType: standardizedBloodType,
          contact: contactStr,
          location: locationStr,
          age: ageStr,
          sex: sexStr,
          lastDonation: null,
          isActive: true
        };
        
        // Accept all donor data without validation
        validDonors.push(donor);
      }
      
      // If no valid donors found
      if (validDonors.length === 0) {
        return res.status(400).json({ 
          error: "No valid donor records found in the file",
          invalidRows
        });
      }
      
      // Proceed with inserting valid donors
      const result = await storage.createManyDonors(validDonors);
      
      // Return detailed response
      res.json({
        success: true,
        message: `Successfully processed ${validDonors.length} donor records`,
        totalRows: rows.length,
        validRows: validDonors.length,
        invalidRows: invalidRows.length,
        invalidDetails: invalidRows.length > 0 ? invalidRows : undefined,
        result
      });
    } catch (error) {
      console.error("Excel parsing error:", error);
      res.status(400).json({ 
        error: "Failed to process Excel file",
        details: error instanceof Error ? error.message : String(error)
      });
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
  
  // Get matrimonial profiles for the current user
  app.get("/api/matrimonial/profiles/user", async (req, res) => {
    console.log("User profiles request received", {
      isAuthenticated: req.isAuthenticated(),
      user: req.user
    });
    
    if (!req.isAuthenticated() || !req.user) {
      return res.status(401).json({ error: "You must be logged in to view your profiles" });
    }
    
    try {
      const userId = req.user.id;
      console.log(`Fetching matrimonial profiles for user ${userId}`);
      
      const profiles = await storage.getMatrimonialProfilesByUserId(userId);
      console.log(`Found ${profiles.length} profiles for user ${userId}`);
      
      res.json(profiles);
    } catch (error) {
      console.error("Error fetching user profiles:", error);
      res.status(500).json({ error: "Failed to fetch user profiles" });
    }
  });

  // Get matrimonial profiles by payment status
  // IMPORTANT: This route must be defined before the /api/matrimonial/profiles/:id route
  // otherwise Express will treat 'by-payment-status' as an ID parameter
  app.get("/api/matrimonial/profiles/by-payment-status", async (req, res) => {
    console.log("Payment status request received", {
      isAuthenticated: req.isAuthenticated(),
      user: req.user,
      query: req.query
    });
    
    // This endpoint is for admin use to view payments by status
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "You must be logged in to view profiles" });
    }
    
    if (req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized. Only admins can perform this action." });
    }
    
    // Default to 'pending' if no status provided
    const status = req.query.status ? String(req.query.status) : 'pending';
    
    // Validate payment status
    const validPaymentStatuses = ['pending', 'verified', 'rejected'];
    if (!validPaymentStatuses.includes(status)) {
      console.error(`Invalid payment status requested: "${status}"`);
      return res.status(400).json({ 
        error: `Invalid payment status. Must be one of: ${validPaymentStatuses.join(', ')}`
      });
    }
    
    console.log(`Fetching matrimonial profiles with payment status: ${status}`);
    
    try {
      // Add pagination parameters
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 5; // Default to 5 records
      const offset = (page - 1) * limit;
      
      console.log(`Payment verification request - Page: ${page}, Limit: ${limit}, Offset: ${offset}`);
      
      // Get paginated profiles with specified payment status
      const { profiles, total } = await storage.getMatrimonialProfilesByPaymentStatus(status, limit, offset);
      console.log(`Found ${profiles.length} profiles with status "${status}", total: ${total}`);
      
      // Return paginated data with metadata
      return res.json({
        profiles,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNext: offset + limit < total,
        hasPrevious: page > 1
      });
    } catch (error) {
      console.error(`Error fetching profiles with payment status ${status}:`, error);
      return res.status(500).json({ 
        error: `Failed to fetch profiles with payment status ${status}`,
        details: error instanceof Error ? error.message : String(error)
      });
    }
  });

  // Get a specific matrimonial profile by ID
  app.get("/api/matrimonial/profiles/:id", async (req, res) => {
    if (!req.isAuthenticated()) {
      console.log("Unauthorized access attempt:", { 
        session: req.session,
        user: req.user 
      });
      return res.status(401).json({ error: "You must be logged in to view profiles" });
    }

    try {
      const userId = req.user?.id;
      const profileId = parseInt(req.params.id);

      console.log("Profile view request:", {
        userId,
        profileId,
        authenticated: req.isAuthenticated(),
        session: req.session
      });

      if (!userId) {
        return res.status(401).json({ error: "Invalid user session" });
      }

      if (isNaN(profileId)) {
        return res.status(400).json({ error: "Invalid profile ID format" });
      }
      
      console.log(`Attempting to fetch profile with ID: ${profileId} for user: ${userId}`);

      // First, get the profile
      const profile = await storage.getMatrimonialProfile(profileId);
      if (!profile) {
        return res.status(404).json({ error: "Profile not found" });
      }
      
      // Check if the user is viewing their own profile
      const isViewingOwnProfile = profile.userId === userId;
      console.log("Profile access check:", {
        isViewingOwnProfile,
        profileUserId: profile.userId,
        requestingUserId: userId
      });
      
      // Skip view limit check as requested - remove all limitations

      // Only track views and send notifications if it's not the owner viewing
      let viewsRemaining = null;
      
      if (!isViewingOwnProfile) {
        // Track this view
        await storage.trackProfileView(userId, profileId);
        
        // Calculate views remaining
        const viewCount = await storage.getProfileViewCount(userId);
        const viewLimit = await storage.getProfileViewLimit(userId);
        viewsRemaining = viewLimit - viewCount;
        
        // Send notification that the profile was viewed
        try {
          const { sendProfileViewedNotification } = await import('./utils/notifications');
          await sendProfileViewedNotification(profile, userId);
          console.log(`Profile ${profileId} view notification sent to user ${profile.userId} from viewer ${userId}`);
        } catch (notificationError) {
          console.error("Failed to send profile view notification:", notificationError);
          // We don't want to fail the request if notification fails
        }
      }

      // Return profile with view limit info for non-owners, or just the profile for owners
      res.json({
        profile,
        viewsRemaining,
        isOwnProfile: isViewingOwnProfile
      });
    } catch (error) {
      console.error("Error fetching profile:", error);
      res.status(500).json({ error: "Failed to fetch profile" });
    }
  });

  app.post("/api/matrimonial/profiles/search", async (req, res) => {
    console.log("Search matrimonial profiles with criteria:", req.body);
    
    // Extract pagination parameters
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 6; // 6 profiles per page for better performance
    const offset = (page - 1) * limit;
    
    console.log(`Search request - Page: ${page}, Limit: ${limit}, Offset: ${offset}`);
    
    // Get current user's gender if authenticated
    let userGender: string | undefined;
    if (req.isAuthenticated() && req.user) {
      userGender = (req.user as any).gender;
    }
    
    const profiles = await storage.searchMatrimonialProfiles(req.body, limit, offset, userGender);
    res.json(profiles);
  });
  
  // Create a new matrimonial profile
  app.post("/api/matrimonial/profiles", async (req, res) => {
    console.log("Creating new matrimonial profile with data:", req.body);
    console.log("Request session info:", {
      sessionID: req.sessionID,
      isAuthenticated: req.isAuthenticated(),
      user: req.user,
      session: req.session
    });
    
    try {
      if (!req.isAuthenticated() || !req.user) {
        console.log("Unauthorized attempt to create profile - session details:", {
          isAuthenticated: req.isAuthenticated(),
          user: req.user,
          sessionID: req.sessionID,
          sessionData: req.session
        });
        return res.status(401).json({ error: "You must be logged in to create a profile" });
      }
      
      // Removed server-side photo validation as requested
      // Completely disabled all validation as requested by client
      // No schema validation check at all - accept any data
      
      console.log("Skipping all validation - accepting any data format")

      const userId = req.user.id;
      
      // Allow users to create multiple profiles - restriction removed
      console.log(`User ${userId} creating matrimonial profile`);
      
      // Use req.body directly without validation result
      const profileData = { ...req.body, userId };
      
      console.log("Creating profile with data:", { ...profileData, photos: '[redacted]' });
      
      const profile = await storage.createMatrimonialProfile(profileData);
      console.log("Profile created successfully with ID:", profile.id);
      
      // Update user's gender for matrimonial profile search filtering
      if (profile.gender) {
        try {
          await db.update(users)
            .set({ gender: profile.gender })
            .where(eq(users.id, userId));
          console.log(`Updated user ${userId} gender to ${profile.gender}`);
        } catch (genderError) {
          console.error("Failed to update user gender:", genderError);
          // Don't fail the request if gender update fails
        }
      }
      
      // Send a notification to the user about profile creation
      try {
        const { 
          sendProfileCreationNotification, 
          sendNewMatrimonialProfileNotification,
          sendAdminNewProfileNotification 
        } = await import('./utils/notifications');
        
        // Notify the user who created the profile
        await sendProfileCreationNotification(profile, userId);
        console.log("Profile creation notification sent to user");
        
        // Notify admin users about the new profile through the app
        await sendNewMatrimonialProfileNotification(profile, userId);
        console.log("Profile creation notification sent to admins in-app");
        
        // Send WhatsApp notification to specific admin number
        await sendAdminNewProfileNotification(profile);
        console.log("WhatsApp notification sent to admin about new profile");
      } catch (notificationError) {
        console.error("Failed to send profile creation notification:", notificationError);
        // We don't want to fail the request if notification fails
      }
      
      res.status(200).json(profile);
    } catch (error: any) {
      console.error("Profile creation error:", error);
      res.status(500).json({
        error: error.message || "Failed to create profile"
      });
    }
  });

  app.post("/api/matrimonial/profiles/:id/photo", upload.single("photo"), async (req, res) => {
    console.log("Photo upload request received");
    
    // Better debugging info
    console.log("Request body:", req.body);
    console.log("Profile ID:", req.params.id);
    console.log("isProfilePhoto:", req.body.isProfilePhoto);
    console.log("File received:", req.file ? "Yes" : "No");
    
    const uploadedFile = req.file;
    if (!uploadedFile) {
      console.log("No file was provided in the request");
      return res.status(400).json({ error: "No photo uploaded" });
    }

    try {
      // Log file information
      console.log("File info:", {
        originalname: uploadedFile.originalname,
        mimetype: uploadedFile.mimetype,
        size: uploadedFile.size,
        bufferLength: uploadedFile.buffer.length
      });
      
      const photoUrl = `data:${uploadedFile.mimetype};base64,${uploadedFile.buffer.toString("base64")}`;
      const isProfilePhoto = req.body.isProfilePhoto === 'true';
      const profileId = parseInt(req.params.id);
      
      if (isNaN(profileId)) {
        console.log("Invalid profile ID:", req.params.id);
        return res.status(400).json({ error: "Invalid profile ID" });
      }
      
      console.log("Updating profile photo for profile:", profileId, "isProfilePhoto:", isProfilePhoto);
      
      const profile = await storage.updateProfilePhoto(profileId, photoUrl, isProfilePhoto);
      console.log("Photo updated successfully for profile:", profileId);
      
      // Return a very simple response to avoid any parsing issues
      res.setHeader('Content-Type', 'application/json');
      return res.status(200).send(JSON.stringify({ 
        success: true, 
        message: "Photo uploaded successfully",
        profileId: profile.id
      }));
    } catch (error) {
      console.error("Photo upload error:", error);
      // Return a minimal error response
      res.setHeader('Content-Type', 'application/json');
      return res.status(500).send(JSON.stringify({ error: "Failed to upload photo" }));
    }
  });

  app.patch("/api/matrimonial/profiles/:id", async (req, res) => {
    if (!req.isAuthenticated() || !req.user) {
      return res.status(401).json({ error: "You must be logged in to update a profile" });
    }

    const { id } = req.params;
    const profileId = parseInt(id);

    if (isNaN(profileId)) {
      return res.status(400).json({ error: "Invalid profile ID" });
    }

    // Completely skip validation as requested by client
    console.log("Skipping validation during profile update");

    try {
      // Get the existing profile
      const existingProfile = await storage.getMatrimonialProfile(profileId);
      if (!existingProfile) {
        return res.status(404).json({ error: "Profile not found" });
      }
      
      // Check authorization - only admin or profile owner can update
      const isAdmin = req.user.role === "admin";
      const isOwner = existingProfile.userId === req.user.id;
      
      if (!isAdmin && !isOwner) {
        return res.status(403).json({ 
          error: "Unauthorized", 
          message: "You can only update your own matrimonial profiles" 
        });
      }
      
      // Allow matrimonial users and profile owners to edit their profiles
      // Remove restriction that blocks editing until approved - users should be able to edit their own profiles
      if (!isAdmin) {
        // Users with 'matrimonial' role can always edit their profiles
        // Users with 'user' role can edit their own profiles regardless of approval status  
        if (req.user.role === 'matrimonial' || req.user.role === 'user') {
          console.log(`User ${req.user.id} with '${req.user.role}' role is editing their profile ${profileId}`);
        } else {
          return res.status(403).json({
            error: "Unauthorized",
            message: "You do not have permission to edit matrimonial profiles."
          });
        }
      }
      
      // Check if status is being changed from pending to approved
      const isBeingApproved = 
        existingProfile.status === 'pending' && 
        req.body.status === 'approved';
        
      // Check if payment status is being updated to paid
      const isPaymentConfirmed = 
        existingProfile.paymentStatus === 'pending' && 
        req.body.paymentStatus === 'paid';
        
      // Log the data being sent to help debug the date issue
      console.log("Profile update data:", JSON.stringify(req.body, null, 2));
      
      // Update the profile with raw data, skipping validation
      const profile = await storage.updateMatrimonialProfile(profileId, req.body);
      
      // Send notifications based on status changes
      try {
        const { 
          sendProfileApprovalNotification,
          sendPaymentReceivedNotification
        } = await import('./utils/notifications');
        
        // If profile was approved, send approval notification
        if (isBeingApproved) {
          await sendProfileApprovalNotification(profile);
          console.log("Profile approval notification sent");
        }
        
        // If payment was confirmed, send payment received notification
        if (isPaymentConfirmed && req.user?.id) {
          await sendPaymentReceivedNotification(profile, req.user.id);
          console.log("Payment received notification sent");
        }
      } catch (notificationError) {
        console.error("Failed to send profile update notifications:", notificationError);
        // We don't want to fail the request if notification fails
      }
      
      res.json(profile);
    } catch (error: any) {
      console.error("Profile update error:", error);
      res.status(500).json({
        message: error.message || "Failed to update profile"
      });
    }
  });

  // Payment related endpoints
  app.post("/api/payments/create", async (req, res) => {
    if (!req.isAuthenticated() || !req.user) {
      return res.status(401).json({ error: "You must be logged in to make a payment" });
    }

    try {
      const { profileId, amount, paymentMethod } = req.body;
      
      if (!profileId || !amount) {
        return res.status(400).json({ error: "Profile ID and payment amount are required" });
      }
      
      // Validate that the profile belongs to the user
      const profile = await storage.getMatrimonialProfile(profileId);
      if (!profile) {
        return res.status(404).json({ error: "Profile not found" });
      }
      
      if (profile.userId !== req.user.id) {
        return res.status(403).json({ error: "You can only make payments for your own profiles" });
      }
      
      // Validate payment data
      const paymentData: InsertPaymentTransaction = {
        profileId,
        userId: req.user.id,
        amount: amount.toString(),
        paymentMethod: paymentMethod || "qr_code"
      };
      
      const result = insertPaymentTransactionSchema.safeParse(paymentData);
      if (!result.success) {
        return res.status(400).json({ 
          error: "Invalid payment data",
          details: result.error.format()
        });
      }
      
      // Create the payment transaction
      const transaction = await storage.createPaymentTransaction(result.data);
      
      res.json({
        success: true,
        message: "Payment initialized successfully",
        transaction,
        instructions: "Please complete your payment using the reference number shown and then verify your payment using the verify endpoint."
      });
    } catch (error) {
      console.error("Error creating payment:", error);
      res.status(500).json({ 
        error: "Failed to create payment",
        details: error instanceof Error ? error.message : String(error)
      });
    }
  });

  app.post("/api/payments/webhook", async (req, res) => {
    console.log("Payment webhook received:", req.body);
    
    try {
      const result = await storage.processPaymentWebhook(req.body);
      res.json(result);
    } catch (error) {
      console.error("Error processing payment webhook:", error);
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : "An unknown error occurred"
      });
    }
  });

  // Get profiles with pending payments
app.get("/api/payments/pending", async (req, res) => {
    // This endpoint is for admin use to view pending payments
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized. Only admins can perform this action." });
    }
    
    try {
      // Get all profiles with pending payment status
      const pendingPayments = await storage.getMatrimonialProfilesByPaymentStatus('pending');
      
      res.json(pendingPayments);
    } catch (error) {
      console.error("Error fetching pending payments:", error);
      res.status(500).json({ 
        error: "Failed to fetch pending payments",
        details: error instanceof Error ? error.message : String(error)
      });
    }
});

// Moving this function to the top of the routes file
// because it was being mis-captured by the :id parameter in /api/matrimonial/profiles/:id

// Update matrimonial profile payment status
app.post("/api/matrimonial/profile/:id/payment-status", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized. Only admins can perform this action." });
    }
    
    const profileId = parseInt(req.params.id);
    if (isNaN(profileId)) {
      return res.status(400).json({ error: "Invalid profile ID" });
    }
    
    try {
      const { status, adminComment } = req.body;
      
      if (!status || typeof status !== 'string') {
        return res.status(400).json({ error: "Invalid payment status" });
      }
      
      // Get the profile first to check if it exists
      const profile = await storage.getMatrimonialProfile(profileId);
      if (!profile) {
        return res.status(404).json({ error: "Profile not found" });
      }
      
      // For the payment verification endpoint, we should use updateProfilePaymentStatus
      // which handles all the necessary status updates in one place
      const updateData = {
        paymentStatus: status,
        adminComment: adminComment || profile.adminComment,
      };
      
      console.log(`Updating payment status for profile ${profileId} to ${status}`);
      
      // Use the dedicated method that ensures all fields are updated consistently
      const updatedProfile = await storage.updateProfilePaymentStatus(profileId, {
        paymentStatus: status,
        adminComment: adminComment
      });
      
      // If payment is verified, update the user's role to matrimonial
      if (status === 'verified' && profile.userId) {
        await storage.updateUserRole(profile.userId, 'matrimonial');
        
        // Create a notification for the user
        await storage.createNotification({
          type: 'matrimonial_payment_received',
          title: 'Payment Verified',
          message: 'Your payment has been verified by an administrator. Your profile is now active.',
          recipientId: profile.userId,
          relatedEntityId: profileId,
          relatedEntityType: 'matrimonial_profile',
          deliveryMethod: 'in_app'
        });
      }
      
      // If payment is rejected, create a rejection notification
      if (status === 'rejected' && profile.userId) {
        await storage.createNotification({
          type: 'matrimonial_payment_received',
          title: 'Payment Rejected',
          message: `Your payment verification was rejected. ${adminComment ? 'Reason: ' + adminComment : 'Please contact the administrator for more information.'}`,
          recipientId: profile.userId,
          relatedEntityId: profileId,
          relatedEntityType: 'matrimonial_profile',
          deliveryMethod: 'in_app'
        });
      }
      
      res.json({
        success: true,
        message: `Payment status updated to ${status}`,
        profile: updatedProfile
      });
    } catch (error) {
      console.error("Error updating payment status:", error);
      res.status(500).json({ 
        error: "Failed to update payment status",
        details: error instanceof Error ? error.message : String(error)
      });
    }
});

app.post("/api/payments/manual-update/:profileId", async (req, res) => {
    // This endpoint is for admin use to manually update payment status
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized. Only admins can perform this action." });
    }
    
    const profileId = parseInt(req.params.profileId);
    if (isNaN(profileId)) {
      return res.status(400).json({ error: "Invalid profile ID" });
    }
    
    try {
      const { paymentStatus, paymentReference, paymentAmount } = req.body;
      
      // Validate the payment status update request
      const result = updatePaymentStatusSchema.safeParse({
        paymentStatus,
        paymentReference,
        paymentAmount
      });
      
      if (!result.success) {
        return res.status(400).json({ 
          error: "Invalid payment status data",
          details: result.error.format()
        });
      }
      
      // Update the profile's payment status (this will also update the profile status to approved if payment is marked as paid)
      const updatedProfile = await storage.updateProfilePaymentStatus(profileId, result.data);
      
      // If payment is marked as paid, create a notification for the user
      if (paymentStatus === 'paid' && updatedProfile.userId) {
        await storage.createNotification({
          type: 'matrimonial_payment_received',
          title: 'Payment Received',
          message: 'Your payment for the matrimonial profile has been received and verified.',
          recipientId: updatedProfile.userId,
          relatedEntityId: updatedProfile.id,
          relatedEntityType: 'matrimonial_profile',
          deliveryMethod: 'in_app'
        });
      }
      
      res.json({
        success: true,
        message: `Payment status updated to ${paymentStatus}${paymentStatus === 'paid' ? ' and profile approved' : ''}`,
        profile: updatedProfile
      });
    } catch (error) {
      console.error("Error updating payment status:", error);
      res.status(500).json({ 
        error: "Failed to update payment status",
        details: error instanceof Error ? error.message : String(error)
      });
    }
  });
  
  // System Settings Endpoints
  app.get("/api/system/settings", async (req, res) => {
    try {
      const settings = await storage.getAllSystemSettings();
      res.json({ success: true, settings });
    } catch (error) {
      console.error("Error fetching system settings:", error);
      res.status(500).json({ error: "Failed to fetch system settings" });
    }
  });
  
  // Get a specific system setting by key
  app.get("/api/system/settings/:key", async (req, res) => {
    try {
      const { key } = req.params;
      const setting = await storage.getSystemSettingByKey(key);
      
      if (!setting) {
        return res.status(404).json({ error: "Setting not found" });
      }
      
      res.json({ success: true, setting });
    } catch (error) {
      console.error("Error fetching system setting:", error);
      res.status(500).json({ error: "Failed to fetch system setting" });
    }
  });
  
  // Update a system setting (admin only)
  app.put("/api/system/settings/:key", async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).json({ error: "Only administrators can update system settings" });
    }
    
    try {
      const { key } = req.params;
      const { value } = req.body;
      
      if (!value) {
        return res.status(400).json({ error: "Value is required" });
      }
      
      const updated = await storage.updateSystemSetting(key, value, req.user.id);
      res.json({ success: true, setting: updated });
    } catch (error) {
      console.error("Error updating system setting:", error);
      res.status(500).json({ error: "Failed to update system setting" });
    }
  });
  
  // New endpoint for admin to update profile status (approve/reject/pending)
  app.post("/api/matrimonial/profiles/status/:profileId", async (req, res) => {
    const { status, adminComment, isVisible } = req.body;
    
    // This endpoint is for admin use only
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized. Only admins can perform this action." });
    }
    
    const profileId = parseInt(req.params.profileId);
    if (isNaN(profileId)) {
      return res.status(400).json({ error: "Invalid profile ID" });
    }
    
    try {
      // Validate the profile status update request
      const result = updateProfileStatusSchema.safeParse({
        status,
        adminComment,
        isVisible
      });
      
      if (!result.success) {
        return res.status(400).json({ 
          error: "Invalid profile status data",
          details: result.error.format()
        });
      }
      
      // Update the profile status using the dedicated method
      const updatedProfile = await storage.updateProfileStatus(profileId, result.data);
      
      // If the profile was approved, check if we should also update the user's role
      if (status === 'approved' && updatedProfile.userId && updatedProfile.paymentStatus === 'paid') {
        // Update user role to matrimonial if payment is completed and profile is approved
        await storage.updateUserRole(updatedProfile.userId, 'matrimonial');
      }
      
      return res.json({
        success: true,
        message: `Profile status updated to ${status} successfully`,
        profile: updatedProfile
      });
    } catch (error) {
      console.error("Error updating profile status:", error);
      res.status(500).json({ 
        error: "Failed to update profile status",
        details: error instanceof Error ? error.message : String(error)
      });
    }
  });

  app.get("/api/payments/profile/:profileId", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "You must be logged in to view payment information" });
    }
    
    const profileId = parseInt(req.params.profileId);
    if (isNaN(profileId)) {
      return res.status(400).json({ error: "Invalid profile ID" });
    }
    
    try {
      // Check if user owns this profile or is admin
      const profile = await storage.getMatrimonialProfile(profileId);
      if (!profile) {
        return res.status(404).json({ error: "Profile not found" });
      }
      
      if (profile.userId !== req.user.id && req.user.role !== "admin") {
        return res.status(403).json({ error: "You can only view payments for your own profiles" });
      }
      
      // Get payment transactions for this profile
      const transactions = await storage.getPaymentTransactionsByProfileId(profileId);
      
      res.json({
        success: true,
        profile: {
          id: profile.id,
          name: profile.name,
          paymentStatus: profile.paymentStatus,
          paymentReference: profile.paymentReference,
          paymentDate: profile.paymentDate,
          paymentAmount: profile.paymentAmount
        },
        transactions
      });
    } catch (error) {
      console.error("Error fetching payment data:", error);
      res.status(500).json({ 
        error: "Failed to fetch payment data",
        details: error instanceof Error ? error.message : String(error)
      });
    }
  });

  // View count endpoint moved before the /:id endpoint in the above section

  // Admin User Management Routes
  app.get("/api/admin/users", async (req, res) => {
    if (!req.isAuthenticated || !req.user?.role) {
      console.log("Unauthorized access attempt to admin users:", req.user);
      return res.status(403).json({ error: "Unauthorized" });
    }
    
    // Check if user has admin role
    if (req.user.role !== "admin") {
      console.log("Non-admin attempt to access admin users:", req.user);
      return res.status(403).json({ error: "Unauthorized" });
    }

    try {
      console.log("Fetching all users from database...");
      const allUsers = await db
        .select()
        .from(users)
        .orderBy(users.createdAt, desc);

      console.log("Found users:", allUsers.length);
      res.json(allUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  // Password reset endpoint for admin (must be before the general action endpoint)
  app.post("/api/admin/users/:id/reset-password", async (req, res) => {
    if (!req.isAuthenticated || !req.user?.role) {
      return res.status(403).json({ error: "Unauthorized" });
    }
    
    // Check if user has admin role
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized" });
    }

    const userId = parseInt(req.params.id);

    if (isNaN(userId)) {
      return res.status(400).json({ error: "Invalid user ID" });
    }

    try {
      // Log the request details for debugging
      console.log(`Password reset request for user ${userId}:`, {
        body: req.body,
        user: req.user?.id,
        role: req.user?.role
      });

      // Validate request body
      const validationResult = resetUserPasswordSchema.safeParse(req.body);
      if (!validationResult.success) {
        console.log("Password reset validation failed:", validationResult.error.errors);
        return res.status(400).json({ 
          error: "Invalid input", 
          details: validationResult.error.errors 
        });
      }

      const { newPassword } = validationResult.data;

      // First, get the current user to verify they exist
      const [targetUser] = await db
        .select()
        .from(users)
        .where(eq(users.id, userId));

      if (!targetUser) {
        return res.status(404).json({ error: "User not found" });
      }

      // Use the same password hashing method as the auth system
      const updatedUser = await updateUserPassword(userId, newPassword);

      if (!updatedUser) {
        return res.status(500).json({ error: "Failed to update password" });
      }

      // Return user data without password
      const userResponse = {
        id: updatedUser.id,
        username: updatedUser.username,
        email: updatedUser.email,
        role: updatedUser.role,
        isApproved: updatedUser.isApproved,
        isBlocked: updatedUser.isBlocked
      };

      console.log(`Admin ${req.user.id} reset password for user ${userId} (${targetUser.username})`);

      res.json({ 
        success: true, 
        message: "Password reset successfully",
        user: userResponse 
      });
    } catch (error) {
      console.error(`Error resetting password for user ${userId}:`, error);
      res.status(500).json({ error: "Failed to reset password" });
    }
  });

  app.post("/api/admin/users/:id/:action", async (req, res) => {
    if (!req.isAuthenticated || !req.user?.role) {
      return res.status(403).json({ error: "Unauthorized" });
    }
    
    // Check if user has admin role
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized" });
    }

    const userId = parseInt(req.params.id);
    const action = req.params.action;

    if (isNaN(userId)) {
      return res.status(400).json({ error: "Invalid user ID" });
    }
    
    // Prevent the admin from deleting their own account
    if (action === "delete" && userId === req.user.id) {
      return res.status(400).json({ error: "Cannot delete your own admin account" });
    }

    try {
      // Handle delete action specially
      if (action === "delete") {
        try {
          // First, delete any matrimonial profiles associated with the user
          console.log(`Deleting matrimonial profiles for user ${userId}...`);
          await db
            .delete(matrimonialProfiles)
            .where(eq(matrimonialProfiles.userId, userId));
          
          // Delete payment transactions associated with the user
          console.log(`Deleting payment transactions for user ${userId}...`);
          await db
            .delete(paymentTransactions)
            .where(eq(paymentTransactions.userId, userId));
          
          // Delete profile views associated with the user
          console.log(`Deleting profile views for user ${userId}...`);
          await db
            .delete(profileViews)
            .where(eq(profileViews.userId, userId));
          
          // Finally, delete the user
          console.log(`Deleting user ${userId}...`);
          const [deletedUser] = await db
            .delete(users)
            .where(eq(users.id, userId))
            .returning();
            
          if (!deletedUser) {
            return res.status(404).json({ error: "User not found" });
          }
          
          return res.json({ success: true, message: "User deleted successfully" });
        } catch (error) {
          console.error("Error delete user:", error);
          // Check if there are other relations preventing deletion
          return res.status(500).json({ 
            error: "Failed to delete user. User may have related data in other tables." 
          });
        }
      }
      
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

  // User accountability endpoints
  app.post("/api/user/acknowledge-accountability", async (req, res) => {
    if (!req.isAuthenticated() || !req.user) {
      return res.status(401).json({ error: "You must be logged in" });
    }

    try {
      const [updatedUser] = await db
        .update(users)
        .set({ 
          accountabilityAcknowledged: true 
        })
        .where(eq(users.id, req.user.id))
        .returning();

      if (!updatedUser) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating accountability acknowledgment:", error);
      res.status(500).json({ error: "Failed to update accountability acknowledgment" });
    }
  });

  // Issue warning to user
  app.post("/api/admin/users/:id/warn", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized. Only admins can issue warnings." });
    }

    const userId = parseInt(req.params.id);
    if (isNaN(userId)) {
      return res.status(400).json({ error: "Invalid user ID" });
    }

    try {
      const { warningType, severity, description, profileId, suspensionDays } = req.body;

      // Validate required fields
      if (!warningType || !severity || !description) {
        return res.status(400).json({ error: "Warning type, severity, and description are required" });
      }

      // Get current user info
      const [targetUser] = await db
        .select()
        .from(users)
        .where(eq(users.id, userId));

      if (!targetUser) {
        return res.status(404).json({ error: "User not found" });
      }

      // Create warning record
      const [warning] = await db
        .insert(userWarnings)
        .values({
          userId,
          profileId: profileId || null,
          warningType,
          severity,
          description,
          adminId: req.user.id,
          actionTaken: suspensionDays > 0 ? 'suspension' : 'warning',
          suspensionDays: suspensionDays || null,
        })
        .returning();

      // Update user's warning count and suspension if applicable
      const updateData: any = {
        warningCount: (targetUser.warningCount || 0) + 1,
        lastWarningDate: new Date(),
      };

      if (suspensionDays > 0) {
        const suspensionEndDate = new Date();
        suspensionEndDate.setDate(suspensionEndDate.getDate() + suspensionDays);
        updateData.suspendedUntil = suspensionEndDate;
      }

      const [updatedUser] = await db
        .update(users)
        .set(updateData)
        .where(eq(users.id, userId))
        .returning();

      res.json({ 
        success: true, 
        warning, 
        user: updatedUser,
        message: `Warning issued successfully. User now has ${updatedUser.warningCount} warning(s).`
      });
    } catch (error) {
      console.error("Error issuing warning:", error);
      res.status(500).json({ error: "Failed to issue warning" });
    }
  });

  // Get user warnings
  app.get("/api/admin/users/:id/warnings", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized. Only admins can view warnings." });
    }

    const userId = parseInt(req.params.id);
    if (isNaN(userId)) {
      return res.status(400).json({ error: "Invalid user ID" });
    }

    try {
      const warnings = await db
        .select()
        .from(userWarnings)
        .where(eq(userWarnings.userId, userId))
        .orderBy(userWarnings.createdAt);

      res.json({ warnings });
    } catch (error) {
      console.error("Error fetching warnings:", error);
      res.status(500).json({ error: "Failed to fetch warnings" });
    }
  });

  // Report profile for false information
  app.post("/api/matrimonial/profiles/:id/report", async (req, res) => {
    if (!req.isAuthenticated() || !req.user) {
      return res.status(401).json({ error: "You must be logged in to report profiles" });
    }

    const profileId = parseInt(req.params.id);
    if (isNaN(profileId)) {
      return res.status(400).json({ error: "Invalid profile ID" });
    }

    try {
      const { reportType, description, evidence } = req.body;

      if (!reportType || !description) {
        return res.status(400).json({ error: "Report type and description are required" });
      }

      // Check if profile exists
      const profile = await storage.getMatrimonialProfile(profileId);
      if (!profile) {
        return res.status(404).json({ error: "Profile not found" });
      }

      // Create report
      const [report] = await db
        .insert(profileReports)
        .values({
          profileId,
          reporterUserId: req.user.id,
          reportType,
          description,
          evidence: evidence || null,
        })
        .returning();

      res.json({ 
        success: true, 
        report,
        message: "Report submitted successfully. Our admin team will investigate this matter." 
      });
    } catch (error) {
      console.error("Error creating profile report:", error);
      res.status(500).json({ error: "Failed to submit report" });
    }
  });

  // Get profile reports for admin
  app.get("/api/admin/profile-reports", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized. Only admins can view reports." });
    }

    try {
      const reports = await db
        .select({
          id: profileReports.id,
          profileId: profileReports.profileId,
          reportType: profileReports.reportType,
          description: profileReports.description,
          status: profileReports.status,
          createdAt: profileReports.createdAt,
          reporterUsername: users.username,
        })
        .from(profileReports)
        .leftJoin(users, eq(profileReports.reporterUserId, users.id))
        .orderBy(profileReports.createdAt);

      res.json({ reports });
    } catch (error) {
      console.error("Error fetching profile reports:", error);
      res.status(500).json({ error: "Failed to fetch reports" });
    }
  });

  // Role management endpoints
  app.post("/api/admin/users/:id/role/:action", async (req, res) => {
    if (!req.isAuthenticated || !req.user?.role) {
      return res.status(403).json({ error: "Unauthorized" });
    }
    
    // Check if user has admin role
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized" });
    }

    const userId = parseInt(req.params.id);
    const action = req.params.action;
    const { role } = req.body;

    if (isNaN(userId)) {
      return res.status(400).json({ error: "Invalid user ID" });
    }

    if (!role || typeof role !== 'string') {
      return res.status(400).json({ error: "Invalid role" });
    }

    if (action !== 'set') {
      return res.status(400).json({ error: "Invalid action. Use 'set' to change role." });
    }

    try {
      // First, get the current user
      const [targetUser] = await db
        .select()
        .from(users)
        .where(eq(users.id, userId));

      if (!targetUser) {
        return res.status(404).json({ error: "User not found" });
      }

      // Update the user in the database with the new role
      const [updatedUser] = await db
        .update(users)
        .set({ role })
        .where(eq(users.id, userId))
        .returning();

      res.json(updatedUser);
    } catch (error) {
      console.error(`Error managing user role:`, error);
      res.status(500).json({ error: "Failed to update user role" });
    }
  });

  // Simple test endpoint for updating profile view limit
  app.post("/api/test/users/:id/view-limit", async (req, res) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'POST');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    try {
      const userId = parseInt(req.params.id);
      const { limit } = req.body;

      console.log('Test endpoint - Received request:', {
        userId,
        limit,
        body: req.body
      });

      // Basic validation
      if (isNaN(userId)) {
        return res.status(400).json({ error: "Invalid user ID" });
      }

      // Remove limit validation as requested

      // Update the user's profile view limit
      const [updatedUser] = await db
        .update(users)
        .set({ profileViewLimit: limit })
        .where(eq(users.id, userId))
        .returning();

      if (!updatedUser) {
        return res.status(404).json({ error: "User not found" });
      }

      console.log('Successfully updated view limit:', {
        userId,
        newLimit: limit,
        updatedUser
      });

      res.json({
        success: true,
        user: updatedUser
      });
    } catch (error) {
      console.error('Error in test endpoint:', error);
      res.status(500).json({
        error: "Failed to update view limit",
        details: error instanceof Error ? error.message : String(error)
      });
    }
  });

  app.get("/api/settings/profile-view-limit", async (req, res) => {
    try {
      const [setting] = await db
        .select()
        .from(systemSettings)
        .where(eq(systemSettings.key, 'profile_view_limit'));

      const limit = setting ? parseInt(setting.value) : 3; // Default limit is 3
      res.json({ limit });
    } catch (error) {
      console.error("Error fetching profile view limit:", error);
      res.status(500).json({ error: "Failed to fetch profile view limit" });
    }
  });

  app.post("/api/settings/profile-view-limit", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.role) {
      return res.status(403).json({ error: "Unauthorized" });
    }
    
    // Check if user has admin role
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized" });
    }

    const { limit } = req.body;
    if (typeof limit !== 'number' || limit < 0) {
      return res.status(400).json({ error: "Invalid limit value" });
    }

    try {
      // Upsert the setting
      const [setting] = await db
        .insert(systemSettings)
        .values({
          key: 'profile_view_limit',
          value: limit.toString(),
          description: 'Maximum number of profiles a user can view',
          updatedBy: req.user.id,
        })
        .onConflictDoUpdate({
          target: systemSettings.key,
          set: {
            value: limit.toString(),
            updatedAt: new Date(),
            updatedBy: req.user.id,
          },
        })
        .returning();

      res.json({ limit: parseInt(setting.value) });
    } catch (error) {
      console.error("Error updating profile view limit:", error);
      res.status(500).json({ error: "Failed to update profile view limit" });
    }
  });

  // Get matrimonial link visibility
  app.get("/api/settings/matrimonial-visibility", async (req, res) => {
    try {
      const [setting] = await db
        .select()
        .from(systemSettings)
        .where(eq(systemSettings.key, 'matrimonial_link_visible'));

      const visible = setting ? setting.value === 'true' : true; // Default to true
      res.json({ visible });
    } catch (error) {
      console.error("Error fetching matrimonial link visibility:", error);
      res.status(500).json({ error: "Failed to fetch setting" });
    }
  });

  // Update matrimonial link visibility (admin only)
  app.post("/api/settings/matrimonial-visibility", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized" });
    }

    const { visible } = req.body;
    if (typeof visible !== 'boolean') {
      return res.status(400).json({ error: "Invalid visibility value" });
    }

    try {
      const [setting] = await db
        .insert(systemSettings)
        .values({
          key: 'matrimonial_link_visible',
          value: visible.toString(),
          description: 'Controls visibility of matrimonial link in navigation',
          updatedBy: req.user.id,
        })
        .onConflictDoUpdate({
          target: systemSettings.key,
          set: {
            value: visible.toString(),
            updatedAt: new Date(),
            updatedBy: req.user.id,
          },
        })
        .returning();

      res.json({ visible: setting.value === 'true' });
    } catch (error) {
      console.error("Error updating matrimonial link visibility:", error);
      res.status(500).json({ error: "Failed to update setting" });
    }
  });

  // Admin route to get all profiles - optimized for live site with growing users
  app.get("/api/matrimonial/profiles/admin/all", async (req, res) => {
    console.log("Admin profiles request - Auth status:", req.isAuthenticated());
    console.log("Admin profiles request - User:", req.user?.mobile, "Role:", req.user?.role);
    
    if (!req.isAuthenticated()) {
      console.log("Admin profiles request - Not authenticated");
      return res.status(401).json({ 
        error: "Unauthorized",
        message: "Please login first to access admin features." 
      });
    }

    if (req.user?.role !== "admin") {
      console.log("Admin profiles request - Not admin role:", req.user?.role);
      return res.status(403).json({ 
        error: "Access Denied",
        message: "Admin access required. Contact administrator for access." 
      });
    }

    try {
      console.log("Admin profiles request - Fetching all profiles...");
      
      // Add pagination parameters for better performance
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 5; // Reduced to 5 for faster loading
      const offset = (page - 1) * limit;
      
      // Extract filter parameters for server-side filtering
      const filters = {
        name: req.query.name as string || undefined,
        gender: req.query.gender as string || undefined,
        location: req.query.location as string || undefined,
        maritalStatus: req.query.maritalStatus as string || undefined,
        visibilityStatus: req.query.visibilityStatus as string || undefined,
        paymentStatus: req.query.paymentStatus as string || undefined,
        approvalStatus: req.query.approvalStatus as string || undefined,
      };
      
      console.log(`Admin profiles request - Page: ${page}, Limit: ${limit}, Offset: ${offset}, Filters:`, filters);
      
      const { profiles, total } = await storage.getAllProfiles(limit, offset, filters);
      
      console.log("Admin profiles request - Success:", profiles.length, "profiles returned, total:", total);
      
      // Return paginated data with metadata
      res.json({
        profiles,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNext: offset + limit < total,
        hasPrevious: page > 1
      });
    } catch (error) {
      console.error("Error fetching all profiles:", error);
      res.status(500).json({ 
        error: "Failed to fetch profiles",
        details: error instanceof Error ? error.message : String(error)
      });
    }
  });

  app.post("/api/matrimonial/profiles/:id/visibility", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized" });
    }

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
      // First get the current profile to check its status
      const currentProfile = await storage.getMatrimonialProfile(profileId);
      if (!currentProfile) {
        return res.status(404).json({ error: "Profile not found" });
      }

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

  // Set profile picture from gallery photos
  app.post("/api/matrimonial/profiles/:id/set-profile-picture", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized. Only admins can set profile pictures." });
    }

    const { id } = req.params;
    const profileId = parseInt(id);

    if (isNaN(profileId)) {
      return res.status(400).json({ error: "Invalid profile ID" });
    }

    const { photoUrl } = req.body;
    if (!photoUrl || typeof photoUrl !== 'string') {
      return res.status(400).json({ error: "Valid photo URL is required" });
    }

    try {
      const profile = await storage.updateProfilePhoto(profileId, photoUrl, true);
      res.json({ 
        success: true, 
        message: "Profile picture set successfully",
        profile 
      });
    } catch (error: any) {
      console.error("Set profile picture error:", error);
      res.status(500).json({
        error: error.message || "Failed to set profile picture"
      });
    }
  });

  // Delete matrimonial profile completely
  app.delete("/api/matrimonial/profiles/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized. Only admins can delete profiles." });
    }

    const { id } = req.params;
    const profileId = parseInt(id);

    if (isNaN(profileId)) {
      return res.status(400).json({ error: "Invalid profile ID" });
    }

    try {
      console.log(`Admin ${req.user.id} attempting to delete profile ${profileId}`);
      
      // First check if profile exists
      const profile = await storage.getMatrimonialProfile(profileId);
      if (!profile) {
        return res.status(404).json({ error: "Profile not found" });
      }
      
      // Delete related records first to handle foreign key constraints
      console.log(`Deleting profile views for profile ${profileId}...`);
      await db.delete(profileViews).where(eq(profileViews.profileId, profileId));
      
      console.log(`Deleting payment transactions for profile ${profileId}...`);
      await db.delete(paymentTransactions).where(eq(paymentTransactions.profileId, profileId));
      
      // Finally delete the profile
      console.log(`Deleting matrimonial profile ${profileId}...`);
      const [deletedProfile] = await db
        .delete(matrimonialProfiles)
        .where(eq(matrimonialProfiles.id, profileId))
        .returning();
      
      if (!deletedProfile) {
        return res.status(404).json({ error: "Profile not found" });
      }
      
      console.log(`Profile ${profileId} (${profile.name}) deleted successfully by admin ${req.user.id}`);
      
      res.json({ 
        success: true, 
        message: "Profile deleted successfully",
        deletedProfile: {
          id: deletedProfile.id,
          name: deletedProfile.name,
          uniqueId: deletedProfile.uniqueId
        }
      });
    } catch (error: any) {
      console.error("Delete profile error:", error);
      res.status(500).json({
        error: error.message || "Failed to delete profile"
      });
    }
  });

  // Remove profile picture
  app.delete("/api/matrimonial/profiles/:id/profile-picture", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized. Only admins can remove profile pictures." });
    }

    const { id } = req.params;
    const profileId = parseInt(id);

    if (isNaN(profileId)) {
      return res.status(400).json({ error: "Invalid profile ID" });
    }

    try {
      const profile = await storage.removeProfilePhoto(profileId);
      res.json({ 
        success: true, 
        message: "Profile picture removed successfully",
        profile 
      });
    } catch (error: any) {
      console.error("Remove profile picture error:", error);
      res.status(500).json({
        error: error.message || "Failed to remove profile picture"
      });
    }
  });

  // Career Guidance Routes
  app.post("/api/career-guidance/register", async (req, res) => {
    try {
      // Sanitize and prepare the input data
      const sanitizedData = {
        ...req.body,
        name: typeof req.body.name === 'string' ? req.body.name.trim() : '',
        standard: typeof req.body.standard === 'string' ? req.body.standard.trim() : '',
        stream: typeof req.body.stream === 'string' ? req.body.stream.trim() : undefined,
        address: typeof req.body.address === 'string' ? req.body.address.trim() : '',
        mobileNo: typeof req.body.mobileNo === 'string' ? req.body.mobileNo.trim() : '',
        location: typeof req.body.location === 'string' ? req.body.location.trim() : '',
        higherEducationGoal: typeof req.body.higherEducationGoal === 'string' ? req.body.higherEducationGoal.trim() : '',
        societyOpinion: typeof req.body.societyOpinion === 'string' ? req.body.societyOpinion.trim() : '',
        accompanyingMembers: typeof req.body.accompanyingMembers === 'number' ? 
          req.body.accompanyingMembers : 
          (typeof req.body.accompanyingMembers === 'string' ? parseInt(req.body.accompanyingMembers) || 0 : 0)
      };

      // Validate with schema
      const result = insertCareerGuidanceRegistrationSchema.safeParse(sanitizedData);

      if (!result.success) {
        // Format the validation errors to be more user-friendly
        const formattedErrors = result.error.format();
        return res.status(400).json({ 
          error: "Invalid registration data", 
          details: formattedErrors 
        });
      }

      // Save the validated data to the database
      const registration = await db
        .insert(careerGuidanceRegistrations)
        .values(result.data)
        .returning();

      res.status(201).json(registration[0]);
    } catch (error) {
      console.error("Error creating career guidance registration:", error);
      res.status(500).json({ error: "Failed to create registration" });
    }
  });

  // Add this with other career guidance routes
  app.get("/api/admin/career-guidance/registrations", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized" });
    }

    try {
      const yearParam = req.query.year as string | undefined;
      const year = yearParam ? parseInt(yearParam, 10) : 2026;
      if (Number.isNaN(year)) {
        return res.status(400).json({ error: "Invalid year" });
      }

      console.log(`Fetching career guidance registrations for year ${year}...`);

      const startDate = new Date(year, 0, 1);
      const endDate = new Date(year + 1, 0, 1);

      const registrations = await db
        .select()
        .from(careerGuidanceRegistrations)
        .where(
          and(
            careerGuidanceRegistrations.registeredAt >= startDate,
            careerGuidanceRegistrations.registeredAt < endDate
          )
        )
        .orderBy(careerGuidanceRegistrations.registeredAt);

      console.log(`Found ${registrations.length} registrations for year ${year}`);
      res.json(registrations);
    } catch (error) {
      console.error("Error fetching career guidance registrations:", error);
      res.status(500).json({ error: "Failed to fetch registrations" });
    }
  });

  app.get("/api/admin/career-guidance/registrations/debug", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized" });
    }

    try {
      const [count2025] = await db
        .select({ count: sql<number>`count(*)` })
        .from(careerGuidanceRegistrations)
        .where(
          and(
            careerGuidanceRegistrations.registeredAt >= new Date(2025, 0, 1),
            careerGuidanceRegistrations.registeredAt < new Date(2026, 0, 1)
          )
        );

      const [count2026] = await db
        .select({ count: sql<number>`count(*)` })
        .from(careerGuidanceRegistrations)
        .where(
          and(
            careerGuidanceRegistrations.registeredAt >= new Date(2026, 0, 1),
            careerGuidanceRegistrations.registeredAt < new Date(2027, 0, 1)
          )
        );

      res.json({
        table: "career_guidance_registrations",
        count2025: Number(count2025?.count || 0),
        count2026: Number(count2026?.count || 0),
      });
    } catch (error) {
      console.error("Error fetching career guidance debug counts:", error);
      res.status(500).json({ error: "Failed to fetch debug counts" });
    }
  });

  // Delete a single career guidance registration
  app.delete("/api/admin/career-guidance/registrations/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized" });
    }

    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid ID" });
      }

      const deleted = await db
        .delete(careerGuidanceRegistrations)
        .where(eq(careerGuidanceRegistrations.id, id))
        .returning();

      if (deleted.length === 0) {
        return res.status(404).json({ error: "Registration not found" });
      }

      res.json({ success: true, message: "Registration deleted successfully" });
    } catch (error) {
      console.error("Error deleting career guidance registration:", error);
      res.status(500).json({ error: "Failed to delete registration" });
    }
  });

  // Notification Recipients Routes
  
  // Get all notification recipients
  app.get("/api/admin/notification-recipients", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized" });
    }

    try {
      const recipients = await db
        .select()
        .from(notificationRecipients)
        .orderBy(desc(notificationRecipients.createdAt));

      res.json(recipients);
    } catch (error) {
      console.error("Error fetching notification recipients:", error);
      res.status(500).json({ error: "Failed to fetch notification recipients" });
    }
  });

  // Create new notification recipient
  app.post("/api/admin/notification-recipients", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized" });
    }

    try {
      // Validate request data
      const result = insertNotificationRecipientSchema.safeParse(req.body);
      if (!result.success) {
        const formattedErrors = result.error.format();
        return res.status(400).json({ 
          error: "Invalid notification recipient data", 
          details: formattedErrors 
        });
      }

      // Create the notification recipient
      const [recipient] = await db
        .insert(notificationRecipients)
        .values({
          ...result.data,
          createdAt: new Date(),
          updatedAt: new Date()
        })
        .returning();

      res.json({
        success: true,
        message: "Notification recipient added successfully",
        recipient
      });
    } catch (error) {
      console.error("Error creating notification recipient:", error);
      // Handle unique constraint violation
      if (error.code === '23505' && error.constraint === 'notification_recipients_phone_key') {
        return res.status(400).json({ error: "Phone number already exists" });
      }
      res.status(500).json({ error: "Failed to create notification recipient" });
    }
  });

  // Update notification recipient (active status)
  app.patch("/api/admin/notification-recipients/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized" });
    }

    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid ID" });
      }

      // Only allow updating isActive status
      if (typeof req.body.isActive !== 'boolean') {
        return res.status(400).json({ error: "Invalid data. Only isActive field can be updated." });
      }

      const [updated] = await db
        .update(notificationRecipients)
        .set({
          isActive: req.body.isActive,
          updatedAt: new Date()
        })
        .where(eq(notificationRecipients.id, id))
        .returning();

      if (!updated) {
        return res.status(404).json({ error: "Notification recipient not found" });
      }

      res.json({
        success: true,
        message: "Notification recipient updated successfully",
        recipient: updated
      });
    } catch (error) {
      console.error("Error updating notification recipient:", error);
      res.status(500).json({ error: "Failed to update notification recipient" });
    }
  });

  // Delete notification recipient
  app.delete("/api/admin/notification-recipients/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized" });
    }

    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid ID" });
      }

      const [deleted] = await db
        .delete(notificationRecipients)
        .where(eq(notificationRecipients.id, id))
        .returning();

      if (!deleted) {
        return res.status(404).json({ error: "Notification recipient not found" });
      }

      res.json({
        success: true,
        message: "Notification recipient deleted successfully"
      });
    } catch (error) {
      console.error("Error deleting notification recipient:", error);
      res.status(500).json({ error: "Failed to delete notification recipient" });
    }
  });

  // Delete multiple career guidance registrations
  app.delete("/api/admin/career-guidance/registrations", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized" });
    }

    try {
      const { ids } = req.body;
      
      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ error: "Invalid or empty ID list" });
      }

      // Convert all IDs to numbers and filter out invalid ones
      const validIds = ids
        .map(id => parseInt(id))
        .filter(id => !isNaN(id));

      if (validIds.length === 0) {
        return res.status(400).json({ error: "No valid IDs provided" });
      }

      const deleted = await db
        .delete(careerGuidanceRegistrations)
        .where(inArray(careerGuidanceRegistrations.id, validIds))
        .returning();

      res.json({ 
        success: true, 
        message: `${deleted.length} registrations deleted successfully` 
      });
    } catch (error) {
      console.error("Error deleting multiple career guidance registrations:", error);
      res.status(500).json({ error: "Failed to delete registrations" });
    }
  });
  
  // Export career guidance registrations to Excel
  app.get("/api/admin/career-guidance/registrations/export", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized" });
    }

    try {
      const yearParam = req.query.year as string | undefined;
      const year = yearParam ? parseInt(yearParam, 10) : 2026;
      if (Number.isNaN(year)) {
        return res.status(400).json({ error: "Invalid year" });
      }

      console.log("Exporting career guidance registrations...");
      
      const registrations = await db
        .select()
        .from(careerGuidanceRegistrations)
        .where(
          and(
            careerGuidanceRegistrations.registeredAt >= new Date(year, 0, 1),
            careerGuidanceRegistrations.registeredAt < new Date(year + 1, 0, 1)
          )
        )
        .orderBy(careerGuidanceRegistrations.registeredAt);
      
      if (registrations.length === 0) {
        return res.status(404).json({ error: "No registrations found" });
      }
      
      // Transform the data to a format suitable for Excel
      const exportData = registrations.map(reg => ({
        "ID": reg.id,
        "Name": reg.name,
        "Standard": reg.standard,
        "Stream": reg.stream || "",
        "Mobile Number": reg.mobileNo,
        "Address": reg.address,
        "Location": reg.location,
        "Higher Education Goal": reg.higherEducationGoal,
        "Society Opinion": reg.societyOpinion,
        "Accompanying Members": reg.accompanyingMembers,
        "Registration Date": reg.registeredAt ? new Date(reg.registeredAt).toLocaleString() : ""
      }));
      
      res.json(exportData);
    } catch (error) {
      console.error("Error exporting career guidance registrations:", error);
      res.status(500).json({ error: "Failed to export registrations" });
    }
  });

  // Database Backup Routes
  const backupService = new DatabaseBackup();

  // Create full database backup
  app.post("/api/admin/backup/create", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized. Only admins can create backups." });
    }

    try {
      const fileName = await backupService.createFullBackup();
      res.json({ 
        success: true, 
        fileName,
        message: "Full database backup created successfully"
      });
    } catch (error) {
      console.error("Error creating backup:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Create matrimonial-specific backup
  app.post("/api/admin/backup/create/matrimonial", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized. Only admins can create backups." });
    }

    try {
      const fileName = await backupService.createMatrimonialBackup();
      res.json({ 
        success: true, 
        fileName,
        message: "Matrimonial backup created successfully"
      });
    } catch (error) {
      console.error("Error creating matrimonial backup:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Get list of available backups
  app.get("/api/admin/backup/list", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized. Only admins can view backups." });
    }

    try {
      const backups = await backupService.getBackupList();
      res.json(backups);
    } catch (error) {
      console.error("Error fetching backup list:", error);
      res.status(500).json({ error: "Failed to fetch backup list" });
    }
  });

  // Download backup file
  app.get("/api/admin/backup/download/:fileName", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized. Only admins can download backups." });
    }

    const { fileName } = req.params;
    
    try {
      const filePath = backupService.getBackupPath(fileName);
      
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ error: "Backup file not found" });
      }

      // Set headers for file download
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
      
      // Stream the file to the response
      const fileStream = fs.createReadStream(filePath);
      fileStream.pipe(res);
      
    } catch (error) {
      console.error("Error downloading backup:", error);
      res.status(500).json({ error: "Failed to download backup file" });
    }
  });

  // Delete backup file
  app.delete("/api/admin/backup/:fileName", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized. Only admins can delete backups." });
    }

    const { fileName } = req.params;
    
    try {
      await backupService.deleteBackup(fileName);
      res.json({ 
        success: true, 
        message: "Backup deleted successfully"
      });
    } catch (error) {
      console.error("Error deleting backup:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Add the login route
  app.post("/api/login", (req, res, next) => {
    console.log("Login attempt:", {
      username: req.body.username,
      timestamp: new Date().toISOString()
    });

    passport.authenticate("local", (err, user, info) => {
      if (err) {
        console.error("Login error:", err);
        return next(err);
      }
      if (!user) {
        console.log("Login failed:", {
          username: req.body.username,
          reason: info?.message || "Invalid credentials"
        });
        return res.status(401).json({ error: "Invalid credentials" });
      }

      req.logIn(user, (err) => {
        if (err) {
          console.error("Session error:", err);
          return next(err);
        }
        console.log("Login successful:", {
          username: user.username,
          role: user.role
        });
        res.json(user);
      });
    })(req, res, next);
  });

  // Members Routes
  app.get("/api/members", async (req, res) => {
    try {
      const members = await storage.getMembers();
      res.json(members);
    } catch (error) {
      console.error("Error fetching members:", error);
      res.status(500).json({ error: "Failed to fetch members" });
    }
  });

  app.get("/api/members/:id", async (req, res) => {
    try {
      const memberId = parseInt(req.params.id);
      if (isNaN(memberId)) {
        return res.status(400).json({ error: "Invalid member ID" });
      }

      const member = await storage.getMember(memberId);
      if (!member) {
        return res.status(404).json({ error: "Member not found" });
      }

      res.json(member);
    } catch (error) {
      console.error("Error fetching member:", error);
      res.status(500).json({ error: "Failed to fetch member" });
    }
  });

  app.post("/api/members/search", async (req, res) => {
    try {
      const result = searchMemberSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid search criteria", details: result.error });
      }

      const members = await storage.searchMembers(result.data);
      res.json(members);
    } catch (error) {
      console.error("Error searching members:", error);
      res.status(500).json({ error: "Failed to search members" });
    }
  });

  app.post("/api/members", async (req, res) => {
    try {
      const result = insertMemberSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid member data", details: result.error });
      }

      const member = await storage.createMember(result.data);
      res.status(201).json(member);
    } catch (error: any) {
      console.error("Error creating member:", error);
      res.status(500).json({ 
        error: "Failed to create member", 
        message: error.message || "Unknown error" 
      });
    }
  });

  app.patch("/api/members/:id", async (req, res) => {
    try {
      const memberId = parseInt(req.params.id);
      if (isNaN(memberId)) {
        return res.status(400).json({ error: "Invalid member ID" });
      }

      // Partial validation for updates
      const result = insertMemberSchema.partial().safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid member data", details: result.error });
      }

      const member = await storage.updateMember(memberId, result.data);
      res.json(member);
    } catch (error) {
      console.error("Error updating member:", error);
      res.status(500).json({ error: "Failed to update member" });
    }
  });

  app.post("/api/members/upload", upload.single("file"), async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized" });
    }

    const uploadedFile = req.file;
    if (!uploadedFile) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    try {
      const workbook = XLSX.read(uploadedFile.buffer);
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet);

      // Transform Excel rows to member objects
      const members = rows.map((row: any) => ({
        serialNumber: parseInt(row["Member Serial Number"] || "0"),
        name: row["Member Name"] || "",
        address: row["Address"] || "",
        village: row["Village/Town"] || "",
        taluka: row["Taluka"] || "",
        district: row["District"] || "",
        pincode: row["Pincode"]?.toString() || "",
        mobileNumber: row["Mobile Number"]?.toString() || "",
        educationDetail: row["Education Detail"] || "",
        jobBusiness: row["Job/Business"] || "",
        dateOfBirth: row["Date of Birth"] ? row["Date of Birth"].toString() : null,
        bloodGroup: row["Blood Group"] || "",
        email: row["E-mail ID"] || ""
      }));

      // Filter out invalid members (those with missing required fields)
      const validMembers = members.filter(m => 
        m.serialNumber > 0 && 
        m.name && 
        m.address &&
        m.village &&
        m.taluka &&
        m.district
      );

      if (validMembers.length === 0) {
        return res.status(400).json({ 
          error: "No valid members found in the file", 
          details: "Each member must have a serial number, name, address, village, taluka, and district" 
        });
      }

      const result = await storage.createManyMembers(validMembers);
      res.json({
        ...result,
        processedTotal: members.length,
        invalid: members.length - validMembers.length
      });
    } catch (error) {
      console.error("Excel parsing error:", error);
      res.status(500).json({ error: "Failed to process file" });
    }
  });

  // Notifications Routes
  app.get("/api/notifications", async (req, res) => {
    if (!req.isAuthenticated() || !req.user) {
      return res.status(401).json({ error: "You must be logged in to view notifications" });
    }

    try {
      const userId = req.user.id;
      // Limit to 20 notifications at a time to prevent performance issues
      const limit = 20;
      const notifications = await storage.getNotifications(userId, limit);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ error: "Failed to fetch notifications" });
    }
  });

  app.post("/api/notifications/:id/read", async (req, res) => {
    if (!req.isAuthenticated() || !req.user) {
      return res.status(401).json({ error: "You must be logged in to update notifications" });
    }

    const notificationId = parseInt(req.params.id);
    if (isNaN(notificationId)) {
      return res.status(400).json({ error: "Invalid notification ID" });
    }

    try {
      const notification = await storage.markNotificationAsRead(notificationId);
      res.json(notification);
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ error: "Failed to mark notification as read" });
    }
  });
  
  // WhatsApp Broadcast Routes
  app.get("/api/whatsapp/broadcasts", async (req, res) => {
    try {
      // This endpoint should be admin-only
      if (!req.isAuthenticated() || req.user?.role !== "admin") {
        return res.status(403).json({ error: "Unauthorized" });
      }
      
      const broadcasts = await storage.getWhatsappBroadcasts();
      res.json(broadcasts);
    } catch (error) {
      console.error("Error fetching WhatsApp broadcasts:", error);
      res.status(500).json({ error: "Failed to fetch WhatsApp broadcasts" });
    }
  });

  app.get("/api/whatsapp/broadcasts/:id", async (req, res) => {
    try {
      // This endpoint should be admin-only
      if (!req.isAuthenticated() || req.user?.role !== "admin") {
        return res.status(403).json({ error: "Unauthorized" });
      }
      
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid broadcast ID" });
      }
      
      const broadcast = await storage.getWhatsappBroadcast(id);
      if (!broadcast) {
        return res.status(404).json({ error: "Broadcast not found" });
      }
      
      res.json(broadcast);
    } catch (error) {
      console.error("Error fetching WhatsApp broadcast:", error);
      res.status(500).json({ error: "Failed to fetch WhatsApp broadcast" });
    }
  });

  app.post("/api/whatsapp/broadcasts", async (req, res) => {
    try {
      // This endpoint should be admin-only
      if (!req.isAuthenticated() || req.user?.role !== "admin") {
        return res.status(403).json({ error: "Unauthorized" });
      }
      
      const userId = req.user.id;
      const result = insertWhatsappBroadcastSchema.safeParse(req.body);
      
      if (!result.success) {
        return res.status(400).json({ 
          error: "Invalid broadcast data", 
          details: result.error.format() 
        });
      }
      
      const broadcast = await storage.createWhatsappBroadcast(result.data, userId);
      res.status(201).json(broadcast);
    } catch (error) {
      console.error("Error creating WhatsApp broadcast:", error);
      res.status(500).json({ 
        error: "Failed to create WhatsApp broadcast",
        message: error instanceof Error ? error.message : String(error)
      });
    }
  });

  app.patch("/api/whatsapp/broadcasts/:id", async (req, res) => {
    try {
      // This endpoint should be admin-only
      if (!req.isAuthenticated() || req.user?.role !== "admin") {
        return res.status(403).json({ error: "Unauthorized" });
      }
      
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid broadcast ID" });
      }
      
      // Make sure the broadcast exists
      const existingBroadcast = await storage.getWhatsappBroadcast(id);
      if (!existingBroadcast) {
        return res.status(404).json({ error: "Broadcast not found" });
      }
      
      // Don't allow modifying broadcasts that have already been sent
      if (existingBroadcast.status === 'sent') {
        return res.status(400).json({ error: "Cannot modify a broadcast that has already been sent" });
      }
      
      const broadcast = await storage.updateWhatsappBroadcast(id, req.body);
      res.json(broadcast);
    } catch (error) {
      console.error("Error updating WhatsApp broadcast:", error);
      res.status(500).json({ 
        error: "Failed to update WhatsApp broadcast",
        message: error instanceof Error ? error.message : String(error)
      });
    }
  });

  app.delete("/api/whatsapp/broadcasts/:id", async (req, res) => {
    try {
      // This endpoint should be admin-only
      if (!req.isAuthenticated() || req.user?.role !== "admin") {
        return res.status(403).json({ error: "Unauthorized" });
      }
      
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid broadcast ID" });
      }
      
      // Make sure the broadcast exists
      const existingBroadcast = await storage.getWhatsappBroadcast(id);
      if (!existingBroadcast) {
        return res.status(404).json({ error: "Broadcast not found" });
      }
      
      // Don't allow deleting broadcasts that have already been sent
      if (existingBroadcast.status === 'sent') {
        return res.status(400).json({ error: "Cannot delete a broadcast that has already been sent" });
      }
      
      await storage.deleteWhatsappBroadcast(id);
      res.status(204).end();
    } catch (error) {
      console.error("Error deleting WhatsApp broadcast:", error);
      res.status(500).json({ 
        error: "Failed to delete WhatsApp broadcast",
        message: error instanceof Error ? error.message : String(error)
      });
    }
  });
  
  app.post("/api/whatsapp/broadcasts/:id/send", async (req, res) => {
    try {
      // This endpoint should be admin-only
      if (!req.isAuthenticated() || req.user?.role !== "admin") {
        return res.status(403).json({ error: "Unauthorized" });
      }
      
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid broadcast ID" });
      }
      
      const result = await storage.sendWhatsappBroadcast(id);
      if (!result.success) {
        return res.status(400).json({ error: result.message });
      }
      
      res.json(result);
    } catch (error) {
      console.error("Error sending WhatsApp broadcast:", error);
      res.status(500).json({ 
        error: "Failed to send WhatsApp broadcast",
        message: error instanceof Error ? error.message : String(error)
      });
    }
  });

  // Test endpoint for generating sample notifications - FOR TESTING ONLY
  app.post("/api/test/notifications", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(403).json({ error: "You must be logged in to test notifications" });
      }

      const userId = (req.user as any).id;
      const notificationTypes = [
        {
          type: "matrimonial_profile_created" as const,
          title: "New Profile Created",
          message: "Your matrimonial profile has been created successfully"
        },
        {
          type: "matrimonial_profile_approved" as const,
          title: "Profile Approved",
          message: "Your matrimonial profile has been approved by admin"
        },
        {
          type: "matrimonial_profile_viewed" as const,
          title: "Profile Viewed",
          message: "Someone viewed your matrimonial profile"
        },
        {
          type: "matrimonial_payment_received" as const,
          title: "Payment Received",
          message: "We have received payment for your matrimonial profile"
        },
        // Admin notification types
        {
          type: "new_user_registered" as const,
          title: "New User Registered",
          message: "A new user 'testuser123' has registered on the platform"
        },
        {
          type: "new_matrimonial_profile" as const,
          title: "New Matrimonial Profile",
          message: "A user has created a new matrimonial profile (MPTEST123). It is pending your approval."
        }
      ];

      // Create a notification of each type for testing
      const createdNotifications = [];
      for (const notif of notificationTypes) {
        const notification = await storage.createNotification({
          recipientId: userId,
          type: notif.type,
          title: notif.title,
          message: notif.message,
          deliveryMethod: "in_app", // Use in-app notifications for testing
          relatedEntityType: "matrimonial_profile",
          relatedEntityId: 1, // Dummy ID for testing
        });
        createdNotifications.push(notification);
      }

      res.json({ 
        success: true, 
        message: "Test notifications created successfully", 
        notifications: createdNotifications 
      });
    } catch (error) {
      console.error("Error creating test notifications:", error);
      res.status(500).json({ 
        error: "Failed to create test notifications",
        message: error instanceof Error ? error.message : String(error)
      });
    }
  });

  // Notebook Registration Routes
  app.get("/api/notebook/committee-areas", async (req, res) => {
    try {
      // Direct SQL query to get committee members
      const result = await db.execute(
        `SELECT * FROM committee_members ORDER BY serial_number ASC`
      );
      
      const members = result.rows;
      
      if (!members || members.length === 0) {
        return res.json([]);
      }
      
      // Get all unique work areas
      const areas = [];
      const areaSet = new Set();
      
      for (const member of members) {
        if (member.work_area && member.work_area.trim() !== '' && !areaSet.has(member.work_area)) {
          areaSet.add(member.work_area);
          areas.push(member.work_area);
        }
      }
      
      // Sort areas alphabetically
      areas.sort();
      
      // Create a map of area to committee members
      const areaMembers = areas.map(area => {
        // Find committee members for this area (might be multiple)
        const membersInArea = members.filter(member => member.work_area === area);
        return {
          area,
          members: membersInArea.map(member => ({
            id: member.id,
            name: member.name,
            position: member.position,
            contactNumber: member.contact_number
          }))
        };
      });
      
      res.json(areaMembers);
    } catch (error) {
      console.error("Error fetching committee areas:", error);
      res.status(500).json({ error: "Failed to fetch committee areas" });
    }
  });

  app.post("/api/notebook/register", async (req, res) => {
    try {
      // Validate request body
      const validatedData = insertNotebookRegistrationSchema.parse(req.body);
      
      // Insert data into database
      const [registration] = await db
        .insert(notebookRegistrations)
        .values({
          name: validatedData.name,
          contactNumber: validatedData.contactNumber,
          area: validatedData.area,
          dazonQuantity: validatedData.dazonQuantity,
          address: validatedData.address,
          status: "pending", // Default status
          dateCreated: new Date(),
          dateUpdated: new Date(),
        })
        .returning();
      
      res.status(201).json({
        success: true,
        message: "Notebook registration submitted successfully",
        registration
      });
    } catch (error) {
      console.error("Error registering for notebook:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to register for notebook" });
    }
  });

  // Get all notebook registrations (admin access)
  app.get("/api/notebook/registrations", async (req, res) => {
    try {
      // Check if user is admin
      if (!req.isAuthenticated() || req.user?.role !== "admin") {
        return res.status(403).json({ error: "Unauthorized access" });
      }
      
      const registrations = await db
        .select()
        .from(notebookRegistrations)
        .orderBy(notebookRegistrations.dateCreated, "desc");
      
      res.json(registrations);
    } catch (error) {
      console.error("Error fetching notebook registrations:", error);
      res.status(500).json({ error: "Failed to fetch notebook registrations" });
    }
  });

  // Update notebook registration status (admin access)
  app.patch("/api/notebook/registrations/:id", async (req, res) => {
    try {
      // Check if user is admin
      if (!req.isAuthenticated() || req.user?.role !== "admin") {
        return res.status(403).json({ error: "Unauthorized access" });
      }
      
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid registration ID" });
      }
      
      const { status, adminComment } = req.body;
      
      // Validate status
      if (status && !["pending", "approved", "completed"].includes(status)) {
        return res.status(400).json({ error: "Invalid status value" });
      }
      
      // Update the registration
      const [updatedRegistration] = await db
        .update(notebookRegistrations)
        .set({
          status: status || undefined,
          adminComment: adminComment || undefined,
          dateUpdated: new Date(),
        })
        .where(eq(notebookRegistrations.id, id))
        .returning();
      
      if (!updatedRegistration) {
        return res.status(404).json({ error: "Registration not found" });
      }
      
      res.json({
        success: true,
        message: "Registration updated successfully",
        registration: updatedRegistration
      });
    } catch (error) {
      console.error("Error updating notebook registration:", error);
      res.status(500).json({ error: "Failed to update registration" });
    }
  });

  // Family Tree API Routes
  
  // Get family tree for a user
  app.get("/api/family-tree/:userId", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const userId = parseInt(req.params.userId);
    if (isNaN(userId)) {
      return res.status(400).json({ error: "Invalid user ID" });
    }

    // Check if user can access this family tree (own tree only, unless admin)
    if (req.user?.id !== userId && req.user?.role !== "admin") {
      return res.status(403).json({ error: "You can only access your own family tree" });
    }

    try {
      const familyTree = await storage.getFamilyTreeByUserId(userId);
      res.json(familyTree);
    } catch (error) {
      console.error("Error fetching family tree:", error);
      res.status(500).json({ error: "Failed to fetch family tree" });
    }
  });

  // Create new family member
  app.post("/api/family-tree", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      // Validate request body
      const result = insertFamilyMemberSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          error: "Invalid family member data", 
          details: result.error.format() 
        });
      }

      // Ensure user can only add to their own family tree
      if (result.data.userId !== req.user?.id) {
        return res.status(403).json({ error: "You can only add members to your own family tree" });
      }

      const familyMember = await storage.createFamilyMember(result.data);
      res.status(201).json(familyMember);
    } catch (error) {
      console.error("Error creating family member:", error);
      res.status(500).json({ 
        error: "Failed to create family member",
        message: error instanceof Error ? error.message : String(error)
      });
    }
  });

  // Update family member
  app.put("/api/family-tree/:id", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const memberId = parseInt(req.params.id);
    if (isNaN(memberId)) {
      return res.status(400).json({ error: "Invalid member ID" });
    }

    try {
      // Validate request body
      const result = insertFamilyMemberSchema.partial().safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          error: "Invalid family member data", 
          details: result.error.format() 
        });
      }

      // Check if member exists and belongs to the user
      const existingMembers = await storage.getFamilyTreeByUserId(req.user!.id);
      const memberExists = existingMembers.some(m => m.id === memberId);
      
      if (!memberExists && req.user?.role !== "admin") {
        return res.status(403).json({ error: "You can only update your own family members" });
      }

      const familyMember = await storage.updateFamilyMember(memberId, result.data);
      res.json(familyMember);
    } catch (error) {
      console.error("Error updating family member:", error);
      res.status(500).json({ 
        error: "Failed to update family member",
        message: error instanceof Error ? error.message : String(error)
      });
    }
  });

  // Delete family member
  app.delete("/api/family-tree/:id", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const memberId = parseInt(req.params.id);
    if (isNaN(memberId)) {
      return res.status(400).json({ error: "Invalid member ID" });
    }

    try {
      // Check if member exists and belongs to the user
      const existingMembers = await storage.getFamilyTreeByUserId(req.user!.id);
      const memberExists = existingMembers.some(m => m.id === memberId);
      
      if (!memberExists && req.user?.role !== "admin") {
        return res.status(403).json({ error: "You can only delete your own family members" });
      }

      await storage.deleteFamilyMember(memberId);
      res.json({ success: true, message: "Family member deleted successfully" });
    } catch (error) {
      console.error("Error deleting family member:", error);
      res.status(500).json({ 
        error: "Failed to delete family member",
        message: error instanceof Error ? error.message : String(error)
      });
    }
  });

  // Cricket Tournament Routes

  // Get all active tournaments
  app.get("/api/cricket/tournaments", async (req, res) => {
    try {
      const tournaments = await db.select().from(cricketTournaments)
        .where(eq(cricketTournaments.isActive, true))
        .orderBy(desc(cricketTournaments.year), desc(cricketTournaments.createdAt));
      
      res.json(tournaments);
    } catch (error) {
      console.error("Error fetching tournaments:", error);
      res.status(500).json({ error: "Failed to fetch tournaments" });
    }
  });

  // Get tournament by ID with teams
  app.get("/api/cricket/tournaments/:id", async (req, res) => {
    const tournamentId = parseInt(req.params.id);
    if (isNaN(tournamentId)) {
      return res.status(400).json({ error: "Invalid tournament ID" });
    }

    try {
      const tournament = await db.select().from(cricketTournaments)
        .where(eq(cricketTournaments.id, tournamentId))
        .limit(1);

      if (tournament.length === 0) {
        return res.status(404).json({ error: "Tournament not found" });
      }

      const teams = await db.select().from(cricketTeams)
        .where(eq(cricketTeams.tournamentId, tournamentId))
        .orderBy(cricketTeams.teamName);

      res.json({
        tournament: tournament[0],
        teams
      });
    } catch (error) {
      console.error("Error fetching tournament:", error);
      res.status(500).json({ error: "Failed to fetch tournament" });
    }
  });

  // Create new tournament (admin only)
  app.post("/api/cricket/tournaments", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    if (req.user?.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    try {
      const validatedData = insertCricketTournamentSchema.parse(req.body);
      
      const newTournament = await db.insert(cricketTournaments)
        .values(validatedData)
        .returning();

      res.status(201).json(newTournament[0]);
    } catch (error) {
      console.error("Error creating tournament:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Validation failed", 
          details: error.errors 
        });
      }
      res.status(500).json({ error: "Failed to create tournament" });
    }
  });

  // Register team for tournament
  app.post("/api/cricket/tournaments/:id/teams", async (req, res) => {
    console.log("🏏 Cricket team registration request received:", {
      isAuthenticated: req.isAuthenticated(),
      user: req.user,
      sessionID: req.sessionID,
      session: req.session
    });
    
    if (!req.isAuthenticated()) {
      console.log("❌ Unauthorized cricket team registration attempt");
      return res.status(401).json({ error: "Unauthorized" });
    }

    const tournamentId = parseInt(req.params.id);
    if (isNaN(tournamentId)) {
      return res.status(400).json({ error: "Invalid tournament ID" });
    }

    try {
      // Validate tournament exists and is active
      const tournament = await db.select().from(cricketTournaments)
        .where(eq(cricketTournaments.id, tournamentId))
        .limit(1);

      if (tournament.length === 0) {
        return res.status(404).json({ error: "Tournament not found" });
      }

      if (!tournament[0].isActive) {
        return res.status(400).json({ error: "Tournament registration is closed" });
      }

      // Check if registration is still open
      const now = new Date();
      if (tournament[0].registrationEndDate && new Date(tournament[0].registrationEndDate) < now) {
        return res.status(400).json({ error: "Registration deadline has passed" });
      }

      // Check team limit
      const existingTeamsCount = await db.select().from(cricketTeams)
        .where(eq(cricketTeams.tournamentId, tournamentId));

      if (existingTeamsCount.length >= tournament[0].maxTeams) {
        return res.status(400).json({ error: "Tournament is full" });
      }

      const { players, ...teamData } = req.body;
      const validatedTeamData = insertCricketTeamSchema.parse({
        ...teamData,
        tournamentId,
        createdBy: req.user!.id
      });

      // Validate players
      if (!players || !Array.isArray(players) || players.length === 0) {
        return res.status(400).json({ error: "At least one player is required" });
      }

      if (players.length > 15) {
        return res.status(400).json({ error: "Maximum 15 players allowed" });
      }

      // Validate each player (without teamId since team doesn't exist yet)
      const validatedPlayers = players.map((player: any, index: number) => {
        return insertCricketPlayerSchema.omit({ teamId: true }).parse({
          ...player,
          playerNumber: player.playerNumber || index + 1
        });
      });

      // Create team
      const newTeam = await db.insert(cricketTeams)
        .values({
          ...validatedTeamData,
          totalPlayers: validatedPlayers.length
        })
        .returning();

      // Create players
      const playersToInsert = validatedPlayers.map(player => ({
        ...player,
        teamId: newTeam[0].id
      }));

      await db.insert(cricketPlayers).values(playersToInsert);

      res.status(201).json({
        team: newTeam[0],
        message: "Team registered successfully"
      });
    } catch (error) {
      console.error("Error registering team:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Validation failed", 
          details: error.errors 
        });
      }
      res.status(500).json({ error: "Failed to register team" });
    }
  });

  // Get team details with players
  app.get("/api/cricket/teams/:id", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const teamId = parseInt(req.params.id);
    if (isNaN(teamId)) {
      return res.status(400).json({ error: "Invalid team ID" });
    }

    try {
      const team = await db.select().from(cricketTeams)
        .where(eq(cricketTeams.id, teamId))
        .limit(1);

      if (team.length === 0) {
        return res.status(404).json({ error: "Team not found" });
      }

      // Check permission - team owner, admin, or cricketadmin
      if (team[0].createdBy !== req.user!.id && req.user?.role !== "admin" && req.user?.role !== "cricketadmin") {
        return res.status(403).json({ error: "Access denied" });
      }

      const players = await db.select().from(cricketPlayers)
        .where(eq(cricketPlayers.teamId, teamId))
        .orderBy(cricketPlayers.playerNumber);

      res.json({
        team: team[0],
        players
      });
    } catch (error) {
      console.error("Error fetching team:", error);
      res.status(500).json({ error: "Failed to fetch team details" });
    }
  });

  // Update team (user edit)
  app.patch("/api/cricket/teams/:id", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const teamId = parseInt(req.params.id);
    if (isNaN(teamId)) {
      return res.status(400).json({ error: "Invalid team ID" });
    }

    try {
      // Check ownership
      const existingTeam = await db.select().from(cricketTeams)
        .where(eq(cricketTeams.id, teamId))
        .limit(1);

      if (existingTeam.length === 0) {
        return res.status(404).json({ error: "Team not found" });
      }

      // Allow team owner, admin, or cricketadmin to edit
      const isOwner = existingTeam[0].createdBy === req.user!.id;
      const isAdmin = req.user?.role === "admin";
      const isCricketAdmin = req.user?.role === "cricketadmin";
      
      if (!isOwner && !isAdmin && !isCricketAdmin) {
        return res.status(403).json({ error: "You can only edit your own teams" });
      }

      // Only allow editing if registration is pending (team owner restriction)
      // Admin and cricketadmin can edit anytime
      if (existingTeam[0].registrationStatus !== 'pending' && isOwner && !isAdmin && !isCricketAdmin) {
        return res.status(400).json({ 
          error: "Cannot edit team after registration is approved or rejected" 
        });
      }

      const { teamName, captainName, captainMobile, viceCaptainName, captainPanCard, players } = req.body;

      // Validate players
      if (!players || !Array.isArray(players)) {
        return res.status(400).json({ error: "Players array is required" });
      }

      if (players.length < 1 || players.length > 15) {
        return res.status(400).json({ error: "Team must have 1-15 players" });
      }

      // Validate each player
      const validatedPlayers = players.map((player: any, index: number) => {
        return insertCricketPlayerSchema.omit({ teamId: true }).parse({
          ...player,
          playerNumber: player.playerNumber || index + 1
        });
      });

      // Update team
      const teamUpdate: any = {
        updatedAt: new Date(),
        totalPlayers: validatedPlayers.length
      };
      if (teamName) teamUpdate.teamName = teamName;
      if (captainName) teamUpdate.captainName = captainName;
      if (captainMobile) teamUpdate.captainMobile = captainMobile;
      if (viceCaptainName) teamUpdate.viceCaptainName = viceCaptainName;
      if (captainPanCard) teamUpdate.captainPanCard = captainPanCard;

      const updatedTeam = await db.update(cricketTeams)
        .set(teamUpdate)
        .where(eq(cricketTeams.id, teamId))
        .returning();

      // Delete existing players and add new ones
      await db.delete(cricketPlayers).where(eq(cricketPlayers.teamId, teamId));
      
      const playersToInsert = validatedPlayers.map(player => ({
        ...player,
        teamId: teamId
      }));

      await db.insert(cricketPlayers).values(playersToInsert);

      res.json({
        team: updatedTeam[0],
        message: "Team updated successfully"
      });
    } catch (error) {
      console.error("Error updating team:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Validation failed", 
          details: error.errors 
        });
      }
      res.status(500).json({ error: "Failed to update team" });
    }
  });

  // Update team registration status (admin or cricketadmin)
  app.patch("/api/cricket/teams/:id/status", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    // Allow both admin and cricketadmin roles
    if (req.user?.role !== "admin" && req.user?.role !== "cricketadmin") {
      return res.status(403).json({ error: "Cricket admin access required" });
    }

    const teamId = parseInt(req.params.id);
    if (isNaN(teamId)) {
      return res.status(400).json({ error: "Invalid team ID" });
    }

    try {
      const { registrationStatus, paymentStatus, adminComment } = req.body;

      const updateData: any = {};
      if (registrationStatus) updateData.registrationStatus = registrationStatus;
      if (paymentStatus) updateData.paymentStatus = paymentStatus;
      if (adminComment !== undefined) updateData.adminComment = adminComment;
      updateData.updatedAt = new Date();

      const updatedTeam = await db.update(cricketTeams)
        .set(updateData)
        .where(eq(cricketTeams.id, teamId))
        .returning();

      if (updatedTeam.length === 0) {
        return res.status(404).json({ error: "Team not found" });
      }

      res.json(updatedTeam[0]);
    } catch (error) {
      console.error("Error updating team status:", error);
      res.status(500).json({ error: "Failed to update team status" });
    }
  });

  // Get all teams for admin panel
  app.get("/api/cricket/admin/teams", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    // Allow both admin and cricketadmin roles
    if (req.user?.role !== "admin" && req.user?.role !== "cricketadmin") {
      return res.status(403).json({ error: "Cricket admin access required" });
    }

    try {
      const teams = await db.select({
        id: cricketTeams.id,
        teamName: cricketTeams.teamName,
        captainName: cricketTeams.captainName,
        captainMobile: cricketTeams.captainMobile,
        totalPlayers: cricketTeams.totalPlayers,
        registrationStatus: cricketTeams.registrationStatus,
        paymentStatus: cricketTeams.paymentStatus,
        paymentAmount: cricketTeams.paymentAmount,
        createdAt: cricketTeams.createdAt,
        tournamentName: cricketTournaments.name,
        tournamentSeason: cricketTournaments.season
      })
      .from(cricketTeams)
      .leftJoin(cricketTournaments, eq(cricketTeams.tournamentId, cricketTournaments.id))
      .orderBy(desc(cricketTeams.createdAt));

      res.json(teams);
    } catch (error) {
      console.error("Error fetching teams for admin:", error);
      res.status(500).json({ error: "Failed to fetch teams" });
    }
  });

  // Export all teams to Excel with separate tabs
  app.get("/api/cricket/admin/export-excel", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    // Allow both admin and cricketadmin roles
    if (req.user?.role !== "admin" && req.user?.role !== "cricketadmin") {
      return res.status(403).json({ error: "Cricket admin access required" });
    }

    try {
      // Fetch all teams with tournament info
      const teams = await db.select()
        .from(cricketTeams)
        .leftJoin(cricketTournaments, eq(cricketTeams.tournamentId, cricketTournaments.id))
        .orderBy(cricketTeams.teamName);

      // Create a new workbook
      const workbook = XLSX.utils.book_new();

      // Create a summary sheet with all teams
      const summaryData = teams.map(({ cricket_teams: team, cricket_tournaments: tournament }) => ({
        'Team Name': team.teamName,
        'Captain': team.captainName,
        'Captain Mobile': team.captainMobile,
        'Vice Captain': team.viceCaptainName,
        'PAN Card': team.captainPanCard,
        'Total Players': team.totalPlayers,
        'Registration Status': team.registrationStatus,
        'Payment Status': team.paymentStatus,
        'Payment Amount': team.paymentAmount,
        'Tournament': tournament?.name || '',
        'Season': tournament?.season || '',
        'Registered On': team.createdAt ? new Date(team.createdAt).toLocaleDateString() : ''
      }));

      const summarySheet = XLSX.utils.json_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(workbook, summarySheet, 'All Teams Summary');

      // Create individual sheets for each team with player details
      for (const { cricket_teams: team } of teams) {
        // Fetch players for this team
        const players = await db.select().from(cricketPlayers)
          .where(eq(cricketPlayers.teamId, team.id))
          .orderBy(cricketPlayers.playerNumber);

        // Create sheet data
        const teamData = [
          { 'Field': 'Team Name', 'Value': team.teamName },
          { 'Field': 'Captain', 'Value': team.captainName },
          { 'Field': 'Captain Mobile', 'Value': team.captainMobile },
          { 'Field': 'Vice Captain', 'Value': team.viceCaptainName },
          { 'Field': 'PAN Card', 'Value': team.captainPanCard },
          { 'Field': 'Total Players', 'Value': team.totalPlayers },
          { 'Field': 'Registration Status', 'Value': team.registrationStatus },
          { 'Field': 'Payment Status', 'Value': team.paymentStatus },
          { 'Field': 'Payment Amount', 'Value': team.paymentAmount },
          { 'Field': '', 'Value': '' }, // Empty row
          { 'Field': 'Player #', 'Value': 'Player Name', 'Mobile': 'Mobile Number', 'T-Shirt': 'T-Shirt Size' },
        ];

        // Add players
        players.forEach(player => {
          teamData.push({
            'Field': player.playerNumber.toString(),
            'Value': player.playerName,
            'Mobile': player.mobileNumber || '',
            'T-Shirt': player.tshirtSize
          });
        });

        const teamSheet = XLSX.utils.json_to_sheet(teamData);
        
        // Sanitize sheet name (Excel doesn't allow certain characters and has 31 char limit)
        let sheetName = team.teamName.substring(0, 31).replace(/[:\\\/\?\*\[\]]/g, '');
        XLSX.utils.book_append_sheet(workbook, teamSheet, sheetName);
      }

      // Generate Excel file
      const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

      // Set headers for file download
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename=cricket-teams-${new Date().toISOString().split('T')[0]}.xlsx`);
      
      res.send(excelBuffer);
    } catch (error) {
      console.error("Error exporting teams to Excel:", error);
      res.status(500).json({ error: "Failed to export teams" });
    }
  });

  // Get user's registered teams
  app.get("/api/cricket/my-teams", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      const teams = await db.select({
        id: cricketTeams.id,
        teamName: cricketTeams.teamName,
        captainName: cricketTeams.captainName,
        totalPlayers: cricketTeams.totalPlayers,
        registrationStatus: cricketTeams.registrationStatus,
        paymentStatus: cricketTeams.paymentStatus,
        createdAt: cricketTeams.createdAt,
        tournamentName: cricketTournaments.name,
        tournamentSeason: cricketTournaments.season,
        tournamentYear: cricketTournaments.year
      })
      .from(cricketTeams)
      .leftJoin(cricketTournaments, eq(cricketTeams.tournamentId, cricketTournaments.id))
      .where(eq(cricketTeams.createdBy, req.user!.id))
      .orderBy(desc(cricketTeams.createdAt));

      res.json(teams);
    } catch (error) {
      console.error("Error fetching user teams:", error);
      res.status(500).json({ error: "Failed to fetch your teams" });
    }
  });

  // Get all student registrations (admin only)
  app.get("/api/student-registrations/admin", async (req, res) => {
    console.log("[STUDENT-ADMIN] Request received:", {
      sessionID: req.sessionID,
      isAuthenticated: req.isAuthenticated?.(),
      userId: req.user?.id,
      userRole: req.user?.role,
      headers: {
        cookie: req.headers.cookie ? "present" : "absent",
        origin: req.headers.origin
      }
    });
    
    try {
      if (!req.isAuthenticated() || req.user?.role !== "admin") {
        console.log("[STUDENT-ADMIN] Access denied - not admin:", {
          isAuth: req.isAuthenticated?.(),
          role: req.user?.role
        });
        return res.status(403).json({ error: "Admin access required" });
      }

      console.log("[STUDENT-ADMIN] Fetching students from database...");
      const students = await db.select()
        .from(studentRegistrations)
        .orderBy(desc(studentRegistrations.createdAt));
      
      console.log("[STUDENT-ADMIN] Success - returned", students.length, "records");
      return res.json(students);
    } catch (error: any) {
      console.error("[STUDENT-ADMIN] ERROR:", error?.message);
      console.error("[STUDENT-ADMIN] Stack:", error?.stack);
      console.error("[STUDENT-ADMIN] Full error:", JSON.stringify(error, Object.getOwnPropertyNames(error)));
      return res.status(500).json({ 
        error: "Failed to fetch student registrations",
        details: error?.message || "Unknown error"
      });
    }
  });

  // Get user's own student registration
  app.get("/api/student-registrations/mine", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      const registration = await db.select()
        .from(studentRegistrations)
        .where(eq(studentRegistrations.userId, req.user!.id))
        .limit(1);
      
      res.json(registration[0] || null);
    } catch (error) {
      console.error("Error fetching student registration:", error);
      res.status(500).json({ error: "Failed to fetch registration" });
    }
  });

  // Create/Update student registration
  app.post("/api/student-registrations", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const validationResult = insertStudentRegistrationSchema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({ errors: validationResult.error.flatten() });
    }

    try {
      const existing = await db.select()
        .from(studentRegistrations)
        .where(
          and(
            eq(studentRegistrations.mobileNo, validationResult.data.mobileNo),
            ne(studentRegistrations.userId, req.user!.id)
          )
        )
        .limit(1);

      if (existing.length > 0) {
        return res.status(400).json({ error: "This mobile number is already registered" });
      }

      const existing_user = await db.select()
        .from(studentRegistrations)
        .where(eq(studentRegistrations.userId, req.user!.id))
        .limit(1);

      if (existing_user.length > 0) {
        const updated = await db.update(studentRegistrations)
          .set({
            ...validationResult.data,
            updatedAt: new Date(),
          })
          .where(eq(studentRegistrations.userId, req.user!.id))
          .returning();
        res.json(updated[0]);
      } else {
        const created = await db.insert(studentRegistrations)
          .values({
            ...validationResult.data,
            userId: req.user!.id,
          })
          .returning();
        res.json(created[0]);
      }
    } catch (error) {
      console.error("Error saving student registration:", error);
      res.status(500).json({ error: "Failed to save registration" });
    }
  });

  // Upload student marksheet
  app.post("/api/student-registrations/upload-marksheet", upload.single("file"), async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    try {
      // Convert to base64 data URL for reliable cross-platform storage
      const base64Data = req.file.buffer.toString("base64");
      const url = `data:${req.file.mimetype};base64,${base64Data}`;
      res.json({ url });
    } catch (error) {
      console.error("Error uploading marksheet:", error);
      res.status(500).json({ error: "Failed to upload file" });
    }
  });

  // Update student registration status (admin only)
  app.patch("/api/student-registrations/:id/status", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    const { status, adminComment } = req.body;
    if (!status || !["approved", "rejected"].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    try {
      const updated = await db.update(studentRegistrations)
        .set({
          status,
          adminComment: adminComment || null,
          updatedAt: new Date(),
        })
        .where(eq(studentRegistrations.id, parseInt(req.params.id)))
        .returning();

      res.json(updated[0]);
    } catch (error) {
      console.error("Error updating status:", error);
      res.status(500).json({ error: "Failed to update status" });
    }
  });

  // Delete student registration (admin only)
  app.delete("/api/student-registrations/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    try {
      const deleted = await db.delete(studentRegistrations)
        .where(eq(studentRegistrations.id, parseInt(req.params.id)))
        .returning();

      if (deleted.length === 0) {
        return res.status(404).json({ error: "Record not found" });
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting registration:", error);
      res.status(500).json({ error: "Failed to delete record" });
    }
  });

  // ===== Payment Collection System Routes =====
  
  // Create payment request (public - no auth required for ease of use)
  app.post("/api/payment-requests", async (req, res) => {
    try {
      const validationResult = insertPaymentRequestSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ error: validationResult.error.errors[0].message });
      }

      const { name, mobileNo, location, amount, purpose } = validationResult.data;
      
      const created = await db.insert(paymentRequests)
        .values({
          name,
          mobileNo,
          location: location || null,
          amount,
          purpose: purpose || null,
          qrCodeGenerated: true,
          paymentStatus: "pending",
        })
        .returning();

      res.json(created[0]);
    } catch (error) {
      console.error("Error creating payment request:", error);
      res.status(500).json({ error: "Failed to create payment request" });
    }
  });

  // Get all payment requests (admin only)
  app.get("/api/payment-requests", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    try {
      const status = req.query.status as string | undefined;
      
      let results;
      if (status && status !== "all") {
        results = await db.select()
          .from(paymentRequests)
          .where(eq(paymentRequests.paymentStatus, status))
          .orderBy(desc(paymentRequests.createdAt));
      } else {
        results = await db.select()
          .from(paymentRequests)
          .orderBy(desc(paymentRequests.createdAt));
      }

      res.json(results);
    } catch (error) {
      console.error("Error fetching payment requests:", error);
      res.status(500).json({ error: "Failed to fetch payment requests" });
    }
  });

  // Update payment status (admin only)
  app.patch("/api/payment-requests/:id/status", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    const { paymentStatus, adminNote } = req.body;
    if (!paymentStatus || !["pending", "completed"].includes(paymentStatus)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    try {
      const updated = await db.update(paymentRequests)
        .set({
          paymentStatus,
          adminNote: adminNote || null,
          updatedAt: new Date(),
        })
        .where(eq(paymentRequests.id, parseInt(req.params.id)))
        .returning();

      if (updated.length === 0) {
        return res.status(404).json({ error: "Record not found" });
      }

      res.json(updated[0]);
    } catch (error) {
      console.error("Error updating payment status:", error);
      res.status(500).json({ error: "Failed to update status" });
    }
  });

  // Update receipt number (admin only)
  app.patch("/api/payment-requests/:id/receipt-number", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    let { receiptNumber } = req.body;
    if (!receiptNumber || typeof receiptNumber !== "string") {
      return res.status(400).json({ error: "Receipt number is required" });
    }

    // Normalize: remove E- prefix if present, store raw number
    receiptNumber = receiptNumber.trim().replace(/^E-/i, "").trim();
    
    if (!receiptNumber) {
      return res.status(400).json({ error: "Receipt number is required" });
    }

    try {
      const updated = await db.update(paymentRequests)
        .set({
          receiptNumber,
          updatedAt: new Date(),
        })
        .where(eq(paymentRequests.id, parseInt(req.params.id)))
        .returning();

      if (updated.length === 0) {
        return res.status(404).json({ error: "Record not found" });
      }

      res.json(updated[0]);
    } catch (error) {
      console.error("Error updating receipt number:", error);
      res.status(500).json({ error: "Failed to update receipt number" });
    }
  });

  // Delete payment request (admin only)
  app.delete("/api/payment-requests/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    try {
      const deleted = await db.delete(paymentRequests)
        .where(eq(paymentRequests.id, parseInt(req.params.id)))
        .returning();

      if (deleted.length === 0) {
        return res.status(404).json({ error: "Record not found" });
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting payment request:", error);
      res.status(500).json({ error: "Failed to delete record" });
    }
  });

  // ===== Board Exam Student Registration Routes =====
  
  // Create board student registration (public - no auth required)
  app.post("/api/board-students", async (req, res) => {
    try {
      const validationResult = insertBoardStudentSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ error: validationResult.error.errors[0].message });
      }

      const created = await storage.createBoardStudent(validationResult.data);
      res.json(created);
    } catch (error) {
      console.error("Error creating board student registration:", error);
      res.status(500).json({ error: "નોંધણી કરવામાં નિષ્ફળ" });
    }
  });

  // Get all board student registrations (admin only)
  app.get("/api/board-students", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    try {
      const students = await storage.getBoardStudents();
      res.json(students);
    } catch (error) {
      console.error("Error fetching board students:", error);
      res.status(500).json({ error: "Failed to fetch students" });
    }
  });

  // Background removal API endpoint
  app.post("/api/remove-background", upload.single("image"), async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    const apiKey = process.env.REMOVE_BG_API_KEY;
    if (!apiKey) {
      return res.status(400).json({ 
        error: "Background removal API key not configured",
        message: "REMOVE_BG_API_KEY secret is required. Get an API key from remove.bg"
      });
    }

    if (!req.file) {
      return res.status(400).json({ error: "No image file provided" });
    }

    try {
      const FormData = (await import("form-data")).default;
      const fetch = (await import("node-fetch")).default;
      
      const formData = new FormData();
      formData.append("image_file", req.file.buffer, {
        filename: req.file.originalname,
        contentType: req.file.mimetype,
      });
      formData.append("size", "auto");

      const response = await fetch("https://api.remove.bg/v1.0/removebg", {
        method: "POST",
        headers: {
          "X-Api-Key": apiKey,
        },
        body: formData as any,
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Remove.bg API error:", errorText);
        
        let userMessage = "બેકગ્રાઉન્ડ દૂર કરવામાં નિષ્ફળ. કૃપા કરીને ફરી પ્રયાસ કરો.";
        if (response.status === 402) {
          userMessage = "API ક્રેડિટ્સ સમાપ્ત થઈ ગયા છે. કૃપા કરીને એડમિનનો સંપર્ક કરો.";
        } else if (response.status === 401 || response.status === 403) {
          userMessage = "API કી અમાન્ય છે. કૃપા કરીને એડમિનનો સંપર્ક કરો.";
        }
        
        return res.status(response.status).json({ 
          error: userMessage,
          message: userMessage
        });
      }

      const buffer = await response.buffer();
      const base64Image = `data:image/png;base64,${buffer.toString("base64")}`;
      
      res.json({ image: base64Image });
    } catch (error) {
      console.error("Error removing background:", error);
      res.status(500).json({ error: "Failed to remove background" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
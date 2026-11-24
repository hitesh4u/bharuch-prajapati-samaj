import { pgTable, text, integer, varchar, date, boolean, timestamp, serial, jsonb, time } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Add users table for authentication
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: varchar("username", { length: 15 }).notNull().unique("users_username_key"), // Modified for mobile number
  password: text("password").notNull(),
  email: text("email").notNull().unique("users_email_key"),
  // Using the existing role column
  role: text("role").default('user').notNull(),
  isApproved: boolean("is_approved").default(false),
  isBlocked: boolean("is_blocked").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  adminComment: text("admin_comment"),
  profileViewLimit: integer("profile_view_limit"),
  // User accountability tracking
  warningCount: integer("warning_count").default(0),
  lastWarningDate: timestamp("last_warning_date"),
  accountabilityAcknowledged: boolean("accountability_acknowledged").default(false),
  suspendedUntil: timestamp("suspended_until"),
  gender: varchar("gender", { length: 1 }), // M for Male, F for Female - optional for non-matrimonial users
});

export const insertUserSchema = createInsertSchema(users)
  .extend({
    username: z.string()
      .min(10, "Mobile number must be at least 10 digits")
      .max(15, "Mobile number cannot exceed 15 digits")
      .regex(/^\+?[1-9]\d{9,14}$/, "Please enter a valid mobile number"),
  })
  .omit({
    id: true,
    role: true,
    isApproved: true,
    isBlocked: true,
    createdAt: true,
    adminComment: true,
    profileViewLimit: true,
  });

// Schema for admin to update user status
export const updateUserStatusSchema = z.object({
  isApproved: z.boolean(),
  isBlocked: z.boolean(),
  adminComment: z.string().optional(),
  role: z.string().optional(),
});

// Schema for admin password reset
export const resetUserPasswordSchema = z.object({
  newPassword: z.string()
    .min(6, "Password must be at least 6 characters")
    .max(100, "Password cannot exceed 100 characters"),
});

// Define valid user roles for the system
export const UserRoles = {
  ADMIN: "admin",
  USER: "user", 
  MATRIMONIAL: "matrimonial",
  CRICKET_ADMIN: "cricketadmin"
} as const;

// Type for user roles
export type UserRole = typeof UserRoles[keyof typeof UserRoles];

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type UpdateUserStatus = z.infer<typeof updateUserStatusSchema>;
export type ResetUserPassword = z.infer<typeof resetUserPasswordSchema>;

// User Warning System
export const userWarnings = pgTable("user_warnings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  profileId: integer("profile_id"), // Optional, if warning is about a specific profile
  warningType: text("warning_type").notNull(), // 'false_info', 'suspicious_activity', 'community_report'
  severity: text("severity").notNull(), // 'low', 'medium', 'high', 'critical'
  description: text("description").notNull(),
  reportedBy: integer("reported_by"), // User ID who reported (if applicable)
  adminId: integer("admin_id"), // Admin who issued the warning
  actionTaken: text("action_taken"), // 'warning', 'suspension', 'termination'
  suspensionDays: integer("suspension_days"),
  isResolved: boolean("is_resolved").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  resolvedAt: timestamp("resolved_at"),
});

export const insertUserWarningSchema = createInsertSchema(userWarnings).omit({
  id: true,
  createdAt: true,
  resolvedAt: true,
});

export type InsertUserWarning = z.infer<typeof insertUserWarningSchema>;
export type UserWarning = typeof userWarnings.$inferSelect;

// Profile Verification Reports
export const profileReports = pgTable("profile_reports", {
  id: serial("id").primaryKey(),
  profileId: integer("profile_id").notNull(),
  reporterUserId: integer("reporter_user_id").notNull(),
  reportType: text("report_type").notNull(), // 'false_info', 'fake_photos', 'wrong_details', 'suspicious'
  description: text("description").notNull(),
  evidence: jsonb("evidence"), // Optional: photos, screenshots, etc.
  status: text("status").default('pending'), // 'pending', 'investigating', 'resolved', 'dismissed'
  adminId: integer("admin_id"), // Admin handling the case
  adminNotes: text("admin_notes"),
  actionTaken: text("action_taken"),
  createdAt: timestamp("created_at").defaultNow(),
  resolvedAt: timestamp("resolved_at"),
});

export const insertProfileReportSchema = createInsertSchema(profileReports).omit({
  id: true,
  status: true,
  adminId: true,
  adminNotes: true,
  actionTaken: true,
  createdAt: true,
  resolvedAt: true,
});

export type InsertProfileReport = z.infer<typeof insertProfileReportSchema>;
export type ProfileReport = typeof profileReports.$inferSelect;

export const donors = pgTable("donors", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  bloodType: varchar("blood_type", { length: 10 }).notNull(),
  contact: varchar("contact", { length: 15 }).notNull(),
  location: text("location").notNull(),
  age: text("age").notNull(),
  sex: varchar("sex", { length: 1 }).notNull(),
  lastDonation: text("last_donation"),
  isActive: boolean("is_active").default(true).notNull(),
});

// Improved donor schema with validation to prevent SQL injection
export const insertDonorSchema = createInsertSchema(donors)
  .omit({
    id: true,
  })
  .extend({
    // Field-specific validation
    name: z.string()
      .min(2, "Name must be at least 2 characters")
      .max(100, "Name cannot exceed 100 characters")
      .transform(val => val.trim()),
      
    bloodType: z.string()
      .min(1, "Blood type is required")
      .max(3, "Blood type cannot exceed 3 characters")
      .regex(/^(A|B|AB|O)[+-]$/, "Invalid blood type format (must be A+, A-, B+, B-, AB+, AB-, O+ or O-)")
      .transform(val => val.toUpperCase()),
      
    contact: z.string()
      .min(10, "Contact must be at least 10 digits")
      .max(15, "Contact cannot exceed 15 digits")
      .regex(/^[0-9+]+$/, "Contact should only contain numbers and + sign")
      .transform(val => val.trim()),
      
    location: z.string()
      .min(2, "Location must be at least 2 characters")
      .max(50, "Location cannot exceed 50 characters")
      .transform(val => val.trim()),
      
    age: z.string()
      .regex(/^[0-9]+$/, "Age must be a number")
      .transform(val => val.trim())
      .refine(val => parseInt(val) >= 18 && parseInt(val) <= 70, "Age must be between 18 and 70"),
      
    sex: z.string()
      .length(1, "Sex must be a single character (M/F)")
      .regex(/^[MF]$/, "Sex must be either M or F")
      .transform(val => val.toUpperCase()),
      
    lastDonation: z.string().optional().nullable(),
    
    isActive: z.boolean().optional().default(true),
  });

// Enhanced search schema with validation to prevent SQL injection
export const searchDonorSchema = z.object({
  name: z.string()
    .max(100, "Name search cannot exceed 100 characters")
    .transform(val => val.trim())
    .optional(),
    
  bloodType: z.string()
    .max(5, "Blood type cannot exceed 5 characters")
    .transform(val => val.toUpperCase())
    .optional(),
    
  location: z.string()
    .max(50, "Location search cannot exceed 50 characters")
    .transform(val => val.trim())
    .optional(),
    
  sex: z.string()
    .transform(val => val.toUpperCase())
    .optional(),
    
  ageRange: z.object({
    min: z.number().int("Minimum age must be a whole number").min(18).max(70).optional(),
    max: z.number().int("Maximum age must be a whole number").min(18).max(70).optional(),
  })
  .refine(data => !data.min || !data.max || data.min <= data.max, {
    message: "Minimum age must be less than or equal to maximum age",
    path: ["min"]
  })
  .optional(),
});

export type InsertDonor = z.infer<typeof insertDonorSchema>;
export type Donor = typeof donors.$inferSelect;
export type SearchDonor = z.infer<typeof searchDonorSchema>;

// Define sibling schema for validation
export const siblingSchema = z.object({
  name: z.string(),
  occupation: z.string(),
  isMarried: z.boolean(),
});

export const matrimonialProfiles = pgTable("matrimonial_profiles", {
  id: serial("id").primaryKey(),
  uniqueId: varchar("unique_id", { length: 10 }).notNull().unique("matrimonial_profiles_unique_id_key"),
  name: text("name").notNull(),
  gender: varchar("gender", { length: 1 }).notNull(),
  birthDate: date("birth_date").notNull(),
  birthTime: time("birth_time"),
  birthPlace: text("birth_place"), // Added birth place
  height: text("height").notNull(),
  weight: text("weight"),
  bloodGroup: varchar("blood_group", { length: 10 }),
  isVegetarian: boolean("is_vegetarian").default(true),
  isMangar: boolean("is_mangar").default(false),
  isSani: boolean("is_sani").default(false),
  education: text("education").notNull(),
  occupation: text("occupation").notNull(),
  jobDescription: text("job_description"), // Added job/business description
  income: text("income").notNull(),
  location: text("location").notNull(), // This will store current address
  nativePlace: text("native_place"),
  mosarPlace: text("mosar_place"),
  mosarContactName: text("mosar_contact_name"),
  mosarContactNumber: varchar("mosar_contact_number", { length: 15 }),
  maritalStatus: text("marital_status").notNull(),
  about: text("about").notNull(),
  expectations: text("expectations"),
  fatherName: text("father_name"),
  fatherOccupation: text("father_occupation"),
  motherName: text("mother_name"),
  motherOccupation: text("mother_occupation"),
  siblings: jsonb("siblings").array(),
  profilePhoto: text("profile_photo"),
  photos: text("photos").array(),
  contact: varchar("contact", { length: 15 }).notNull().unique("matrimonial_profiles_contact_key"),
  email: text("email").notNull().unique("matrimonial_profiles_email_key"),
  isActive: boolean("is_active").default(true),
  // Status is now tracked in the status field
  isVisible: boolean("is_visible").default(true),
  adminComment: text("admin_comment"),
  status: text("status").default("pending").notNull(), // pending, approved, rejected
  // Payment related fields
  paymentStatus: text("payment_status").default("pending").notNull(), // pending, paid, failed
  paymentReference: text("payment_reference"), // Reference ID for the payment
  paymentDate: timestamp("payment_date"), // Date when payment was made
  paymentAmount: text("payment_amount").default("500"), // Amount to be paid
  // End of payment fields  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  userId: integer("user_id").references(() => users.id),
});

export const insertMatrimonialProfileSchema = createInsertSchema(matrimonialProfiles)
  .extend({
    birthDate: z.union([z.string(), z.date()]).transform((val) => {
      if (val instanceof Date) return val;
      return new Date(val);
    }),
    birthTime: z.string().optional(),
    birthPlace: z.string().optional(), // Added birth place
    weight: z.string().optional(),
    bloodGroup: z.string().optional(),
    isVegetarian: z.boolean().optional(),
    isMangar: z.boolean().optional(),
    isSani: z.boolean().optional(),
    jobDescription: z.string().optional(), // Added job description
    nativePlace: z.string().optional(),
    mosarPlace: z.string().optional(),
    mosarContactName: z.string().optional(),
    mosarContactNumber: z.string().optional(),
    fatherName: z.string().optional(),
    fatherOccupation: z.string().optional(),
    motherName: z.string().optional(),
    motherOccupation: z.string().optional(),
    siblings: z.array(siblingSchema).optional(),
    userId: z.number().optional(),
    photos: z.array(z.string()).optional(), // Add photos field for client validation
  })
  .omit({
    id: true,
    adminComment: true,
    status: true,
    createdAt: true,
    updatedAt: true,
    profilePhoto: true,
    uniqueId: true,
  });

export const searchMatrimonialProfileSchema = z.object({
  name: z.string()
    .max(100, "Name search cannot exceed 100 characters")
    .transform(val => val?.trim())
    .optional(),
  contact: z.string()
    .max(15, "Mobile number cannot exceed 15 digits")
    .transform(val => val?.trim())
    .optional(),
  gender: z.string().optional(),
  ageRange: z.object({
    min: z.number().optional(),
    max: z.number().optional(),
  }).optional(),
  maritalStatus: z.string().optional(),
  location: z.string().optional(),
  education: z.string().optional(),
  nativePlace: z.string().optional(), // Added native place to search
  mosarPlace: z.string().optional(), // Added mosar place to search
});

// System settings table for admin configurable values
export const systemSettings = pgTable("system_settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  description: text("description"),
  updatedAt: timestamp("updated_at").defaultNow(),
  updatedBy: integer("updated_by").references(() => users.id),
});

export const insertSystemSettingSchema = createInsertSchema(systemSettings)
  .omit({
    id: true,
    updatedAt: true,
  });

export type InsertMatrimonialProfile = z.infer<typeof insertMatrimonialProfileSchema>;
export type MatrimonialProfile = typeof matrimonialProfiles.$inferSelect;
export type SearchMatrimonialProfile = z.infer<typeof searchMatrimonialProfileSchema>;
export type Sibling = z.infer<typeof siblingSchema>;

export const approveProfileSchema = z.object({
  isApproved: z.boolean(),
  adminComment: z.string().optional(),
  isVisible: z.boolean().optional(),
});

// Schema for admin to approve/reject profiles
export const updateProfileStatusSchema = z.object({
  status: z.enum(["pending", "approved", "rejected"]),
  adminComment: z.string().optional(),
  isVisible: z.boolean().optional(),
});

export type SystemSetting = typeof systemSettings.$inferSelect;
export type InsertSystemSetting = z.infer<typeof insertSystemSettingSchema>;
export type UpdateProfileStatus = z.infer<typeof updateProfileStatusSchema>;

// Add UpdateProfileVisibility type definition after other types
export const updateProfileVisibilitySchema = z.object({
  isVisible: z.boolean(),
});

export type UpdateProfileVisibility = z.infer<typeof updateProfileVisibilitySchema>;

// Add payment related schema
export const updatePaymentStatusSchema = z.object({
  paymentStatus: z.enum(['pending', 'paid', 'failed']),
  paymentReference: z.string().optional(),
  paymentAmount: z.string().optional(),
});

export type UpdatePaymentStatus = z.infer<typeof updatePaymentStatusSchema>;

// Add payment transactions table
export const paymentTransactions = pgTable("payment_transactions", {
  id: serial("id").primaryKey(),
  profileId: integer("profile_id").references(() => matrimonialProfiles.id),
  userId: integer("user_id").references(() => users.id),
  amount: text("amount").notNull(),
  status: text("status").default("pending").notNull(), // pending, completed, failed
  paymentMethod: text("payment_method").default("qr_code").notNull(), // qr_code, bank_transfer, cash
  transactionId: text("transaction_id"), // External transaction ID
  referenceNumber: text("reference_number"), // Reference number for the payment
  paymentData: jsonb("payment_data"), // Additional payment data
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertPaymentTransactionSchema = createInsertSchema(paymentTransactions)
  .extend({
    amount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Amount must be a valid number"),
    paymentMethod: z.enum(['qr_code', 'bank_transfer', 'cash']).default('qr_code'),
    transactionId: z.string().optional(),
    referenceNumber: z.string().optional(),
    paymentData: z.record(z.unknown()).optional(),
  })
  .omit({
    id: true,
    status: true,
    createdAt: true,
    updatedAt: true,
  });

export type PaymentTransaction = typeof paymentTransactions.$inferSelect;
export type InsertPaymentTransaction = z.infer<typeof insertPaymentTransactionSchema>;

// Add profile views tracking table
export const profileViews = pgTable("profile_views", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  profileId: integer("profile_id").notNull().references(() => matrimonialProfiles.id),
  viewedAt: timestamp("viewed_at").defaultNow(),
});

export const insertProfileViewSchema = createInsertSchema(profileViews)
  .omit({
    id: true,
    viewedAt: true,
  });

export type ProfileView = typeof profileViews.$inferSelect;
export type InsertProfileView = z.infer<typeof insertProfileViewSchema>;

// Notebook Registration table for Dazon notebooks
export const notebookRegistrations = pgTable("notebook_registrations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  contactNumber: varchar("contact_number", { length: 15 }).notNull(),
  area: text("area").notNull(),
  dazonQuantity: integer("dazon_quantity").notNull(),
  address: text("address").notNull(),
  status: text("status").default("pending").notNull(), // pending, approved, completed
  dateCreated: timestamp("date_created").defaultNow(),
  dateUpdated: timestamp("date_updated").defaultNow(),
  adminComment: text("admin_comment"),
});

export const insertNotebookRegistrationSchema = createInsertSchema(notebookRegistrations)
  .extend({
    name: z.string().min(2, { message: "Name must be at least 2 characters" }),
    contactNumber: z.string()
      .min(10, { message: "Contact number must be at least 10 digits" })
      .max(15, { message: "Contact number must not exceed 15 digits" })
      .regex(/^[0-9+\-\s]+$/, { message: "Invalid phone number format" }),
    area: z.string().min(2, { message: "Area is required" }),
    dazonQuantity: z.number()
      .min(1, { message: "Quantity must be at least 1" })
      .max(100, { message: "Quantity cannot exceed 100" }),
    address: z.string().min(5, { message: "Address must be at least 5 characters" }),
  })
  .omit({
    id: true,
    status: true,
    dateCreated: true,
    dateUpdated: true,
    adminComment: true,
  });

export type NotebookRegistration = typeof notebookRegistrations.$inferSelect;
export type InsertNotebookRegistration = z.infer<typeof insertNotebookRegistrationSchema>;

// Simplified career guidance registration table
export const careerGuidanceRegistrations = pgTable("career_guidance_registrations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  standard: text("standard").notNull(),
  stream: text("stream"), // New field
  address: text("address").notNull(),
  mobileNo: varchar("mobile_no", { length: 15 }).notNull(),
  location: text("location").notNull(),
  higherEducationGoal: text("higher_education_goal").notNull(),
  societyOpinion: text("society_opinion").notNull(),
  accompanyingMembers: integer("accompanying_members").notNull(),
  registeredAt: timestamp("registered_at").defaultNow(),
});

export const insertCareerGuidanceRegistrationSchema = createInsertSchema(careerGuidanceRegistrations)
  .extend({
    // Name validation: only allow letters, spaces, and periods
    name: z.string()
      .min(3, { message: "Name must be at least 3 characters" })
      .max(100, { message: "Name must be less than 100 characters" })
      .regex(/^[A-Za-z\s.]+$/, { 
        message: "Name can only contain letters, spaces, and periods" 
      }),
    
    // Standard must be one of the predefined values
    standard: z.enum([
      "Standard-10",
      "Standard-12",
      "Graduation",
      "Others"
    ], { 
      errorMap: () => ({ message: "Please select a valid standard" }) 
    }),
    
    // Stream is optional but when provided must be valid
    stream: z.string()
      .regex(/^[A-Za-z0-9\s.,-]+$/, { 
        message: "Stream can only contain letters, numbers, spaces, and basic punctuation" 
      })
      .max(50, { message: "Stream must be less than 50 characters" })
      .optional(),
    
    // Address validation to prevent SQL injection
    address: z.string()
      .min(5, { message: "Address must be at least 5 characters" })
      .max(200, { message: "Address must be less than 200 characters" })
      .regex(/^[A-Za-z0-9\s.,\-/#]+$/, { 
        message: "Address can only contain letters, numbers, spaces, and common punctuation" 
      }),
    
    // Mobile number validation
    mobileNo: z.string()
      .min(10, { message: "Mobile number must be at least 10 digits" })
      .max(15, { message: "Mobile number must be less than 15 digits" })
      .regex(/^[0-9+]+$/, { 
        message: "Mobile number can only contain numbers and '+' symbol" 
      }),
    
    // Location must be one of the predefined values
    location: z.enum([
      "Bharuch",
      "Ankleshwer",
      "Gadkhol_Mandva_Andara",
      "Hasot",
      "Jambuser",
      "Valia",
      "Zadeshwar",
      "Jhagadia"
    ], { 
      errorMap: () => ({ message: "Please select a valid location" }) 
    }),
    
    // Higher education goal validation
    higherEducationGoal: z.string()
      .min(3, { message: "Higher education goal must be at least 3 characters" })
      .max(500, { message: "Higher education goal must be less than 500 characters" })
      .regex(/^[A-Za-z0-9\s.,\-/#&()]+$/, { 
        message: "Higher education goal can only contain letters, numbers, spaces, and common punctuation" 
      }),
    
    // Society opinion validation
    societyOpinion: z.string()
      .min(3, { message: "Society opinion must be at least 3 characters" })
      .max(500, { message: "Society opinion must be less than 500 characters" })
      .regex(/^[A-Za-z0-9\s.,\-/#&()]+$/, { 
        message: "Society opinion can only contain letters, numbers, spaces, and common punctuation" 
      }),
    
    // Accompanying members validation
    accompanyingMembers: z.number()
      .int({ message: "Accompanying members must be a whole number" })
      .min(0, { message: "Accompanying members must be at least 0" })
      .max(10, { message: "Accompanying members cannot exceed 10" })
  })
  .omit({
    id: true,
    registeredAt: true,
  });

export type InsertCareerGuidanceRegistration = z.infer<typeof insertCareerGuidanceRegistrationSchema>;
export type CareerGuidanceRegistration = typeof careerGuidanceRegistrations.$inferSelect;

// Members table for Prajapati Samaj members from Bharuch
export const members = pgTable("members", {
  id: serial("id").primaryKey(),
  serialNumber: integer("serialNumber").notNull().unique("members_serial_number_key"),
  name: text("name").notNull(),
  // Current address fields
  address: text("address").notNull(),
  village: text("village").notNull(),
  taluka: text("taluka").notNull(),
  district: text("district").notNull(),
  pincode: varchar("pincode", { length: 10 }),
  // Native address fields
  nativeAddress: text("nativeaddress"),
  nativeVillage: text("nativevillage"),
  nativeTaluka: text("nativetaluka"),
  nativeDistrict: text("nativedistrict"),
  nativePincode: varchar("nativepincode", { length: 10 }),
  mobileNumber: varchar("mobileNumber", { length: 15 }),
  educationDetail: text("educationDetail"),
  jobBusiness: text("jobBusiness"),
  dateOfBirth: date("dateOfBirth"),
  bloodGroup: varchar("bloodGroup", { length: 10 }),
  email: text("email"),
  createdAt: timestamp("createdAt").defaultNow(),
});

export const insertMemberSchema = createInsertSchema(members)
  .omit({
    id: true,
    createdAt: true,
  });

export const searchMemberSchema = z.object({
  name: z.string().optional(),
  village: z.string().optional(),
  taluka: z.string().optional(),
  pincode: z.string().optional(),
});

export type InsertMember = z.infer<typeof insertMemberSchema>;
export type Member = typeof members.$inferSelect;
export type SearchMember = z.infer<typeof searchMemberSchema>;

// WhatsApp broadcast messages
export const whatsappBroadcasts = pgTable("whatsapp_broadcasts", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  scheduledFor: timestamp("scheduled_for"),
  sentAt: timestamp("sent_at"),
  status: text("status").default("draft").notNull(), // draft, scheduled, sent, failed
  recipientType: text("recipient_type").default("all").notNull(), // all, filtered
  filterCriteria: jsonb("filter_criteria"), // For storing filter criteria like village, taluka, etc.
  createdAt: timestamp("created_at").defaultNow(),
  createdBy: integer("created_by").references(() => users.id),
  totalRecipients: integer("total_recipients"),
  successCount: integer("success_count").default(0),
  failureCount: integer("failure_count").default(0),
});

// System notifications table
export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(), // matrimonial_profile_created, matrimonial_profile_approved, matrimonial_profile_rejected, etc.
  title: text("title").notNull(),
  message: text("message").notNull(),
  recipientId: integer("recipient_id").references(() => users.id),
  relatedEntityId: integer("related_entity_id"), // ID of the related entity (e.g., matrimonial profile ID)
  relatedEntityType: text("related_entity_type"), // Type of the related entity (e.g., matrimonial_profile)
  status: text("status").default("pending").notNull(), // pending, sent, failed
  sentAt: timestamp("sent_at"),
  createdAt: timestamp("created_at").defaultNow(),
  isRead: boolean("is_read").default(false),
  deliveryMethod: text("delivery_method").default("whatsapp").notNull(), // whatsapp, sms, email, in_app
  failureReason: text("failure_reason"),
  retryCount: integer("retry_count").default(0),
  metadata: jsonb("metadata"), // Additional data related to the notification
});

export const insertNotificationSchema = createInsertSchema(notifications)
  .extend({
    // Title validation
    title: z.string()
      .min(3, { message: "Title must be at least 3 characters" })
      .max(100, { message: "Title must be less than 100 characters" }),
      
    // Message validation
    message: z.string()
      .min(5, { message: "Message must be at least 5 characters" })
      .max(4096, { message: "Message must be less than 4096 characters" }),
      
    // Type validation - limit to predefined notification types
    type: z.enum([
      'matrimonial_profile_created',
      'matrimonial_profile_approved',
      'matrimonial_profile_rejected',
      'matrimonial_profile_updated',
      'matrimonial_profile_viewed',
      'matrimonial_payment_received',
      'matrimonial_profile_activated',
      'new_user_registered',
      'new_matrimonial_profile'
    ]),
    
    // Delivery method validation
    deliveryMethod: z.enum(['whatsapp', 'sms', 'email', 'in_app']).default('whatsapp'),
  })
  .omit({
    id: true,
    status: true,
    sentAt: true,
    createdAt: true,
    isRead: true,
    failureReason: true,
    retryCount: true,
  });

export const insertWhatsappBroadcastSchema = createInsertSchema(whatsappBroadcasts)
  .extend({
    // Title validation
    title: z.string()
      .min(3, { message: "Title must be at least 3 characters" })
      .max(100, { message: "Title must be less than 100 characters" }),
      
    // Message validation
    message: z.string()
      .min(5, { message: "Message must be at least 5 characters" })
      .max(4096, { message: "Message must be less than 4096 characters" }),
      
    // Optional scheduled time
    scheduledFor: z.string().transform(str => new Date(str)).optional(),
    
    // Filter criteria as an object
    filterCriteria: z.object({
      village: z.string().optional(),
      taluka: z.string().optional(),
      district: z.string().optional(),
    }).optional().nullable(),
  })
  .omit({
    id: true,
    sentAt: true,
    status: true,
    createdAt: true,
    totalRecipients: true,
    successCount: true,
    failureCount: true,
  });

export type WhatsappBroadcast = typeof whatsappBroadcasts.$inferSelect;
export type InsertWhatsappBroadcast = z.infer<typeof insertWhatsappBroadcastSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;

// Committee Members table for managing samaj committee members
export const committeeMembers = pgTable("committee_members", {
  id: serial("id").primaryKey(),
  serialNumber: integer("serial_number").notNull(),
  name: text("name").notNull(),
  position: text("position").notNull(),
  workArea: text("work_area").notNull(),
  address: text("address").notNull(),
  contactNumber: varchar("contact_number", { length: 15 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertCommitteeMemberSchema = createInsertSchema(committeeMembers)
  .omit({
    id: true,
    createdAt: true,
    updatedAt: true,
  })
  .extend({
    name: z.string().min(2, { message: "Name must be at least 2 characters" }),
    position: z.string().min(2, { message: "Position is required" }),
    workArea: z.string().min(2, { message: "Work area is required" }),
    address: z.string().min(5, { message: "Address must be at least 5 characters" }),
    contactNumber: z.string()
      .min(10, { message: "Contact number must be at least 10 digits" })
      .max(15, { message: "Contact number must not exceed 15 digits" })
      .regex(/^[0-9+\-\s]+$/, { message: "Invalid phone number format" }),
  });

export type CommitteeMember = typeof committeeMembers.$inferSelect;
export type InsertCommitteeMember = z.infer<typeof insertCommitteeMemberSchema>;

// Notification Recipients table for configuring who receives automated notifications
export const notificationRecipients = pgTable("notification_recipients", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: varchar("phone", { length: 15 }).notNull().unique("notification_recipients_phone_key"),
  isActive: boolean("is_active").default(true),
  notificationType: varchar("notification_type", { length: 20 }).default("matrimonial"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertNotificationRecipientSchema = createInsertSchema(notificationRecipients)
  .omit({
    id: true,
    createdAt: true,
    updatedAt: true,
  })
  .extend({
    name: z.string().min(2, { message: "Name must be at least 2 characters" }),
    phone: z.string()
      .min(10, { message: "Phone number must be at least 10 digits" })
      .max(15, { message: "Phone number must not exceed 15 digits" })
      .regex(/^[0-9+\-\s]+$/, { message: "Invalid phone number format" }),
    notificationType: z.string().default("matrimonial"),
    isActive: z.boolean().default(true),
  });

export type NotificationRecipient = typeof notificationRecipients.$inferSelect;
export type InsertNotificationRecipient = z.infer<typeof insertNotificationRecipientSchema>;

// Family Tree Schema
export const familyMembers = pgTable("family_members", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(), // Owner of the family tree
  name: varchar("name", { length: 100 }).notNull(),
  villageLocation: varchar("village_location", { length: 100 }),
  relationshipType: varchar("relationship_type", { length: 50 }).notNull(),
  birthYear: integer("birth_year"),
  status: varchar("status", { length: 20 }).default("living"), // living, deceased
  parentMemberId: integer("parent_member_id"), // Self-referencing for tree structure
  profilePhoto: text("profile_photo"), // Optional photo URL
  notes: text("notes"), // Optional personal notes
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relationship type enum for validation
export const RelationshipTypes = {
  FATHER: "father",
  MOTHER: "mother",
  PATERNAL_GRANDFATHER: "paternal_grandfather",
  PATERNAL_GRANDMOTHER: "paternal_grandmother", 
  MATERNAL_GRANDFATHER: "maternal_grandfather",
  MATERNAL_GRANDMOTHER: "maternal_grandmother",
  ELDER_BROTHER: "elder_brother",
  YOUNGER_BROTHER: "younger_brother",
  ELDER_SISTER: "elder_sister",
  YOUNGER_SISTER: "younger_sister",
  HUSBAND: "husband",
  WIFE: "wife",
  SON: "son",
  DAUGHTER: "daughter",
  PATERNAL_UNCLE: "paternal_uncle",
  PATERNAL_AUNT: "paternal_aunt",
  MATERNAL_UNCLE: "maternal_uncle",
  MATERNAL_AUNT: "maternal_aunt",
  NEPHEW: "nephew",
  NIECE: "niece",
} as const;

export const insertFamilyMemberSchema = createInsertSchema(familyMembers)
  .extend({
    name: z.string().min(1, "Name is required").max(100, "Name too long"),
    villageLocation: z.string().max(100, "Location too long").optional(),
    relationshipType: z.enum([
      "father", "mother", "paternal_grandfather", "paternal_grandmother",
      "maternal_grandfather", "maternal_grandmother", "elder_brother", 
      "younger_brother", "elder_sister", "younger_sister", "husband", 
      "wife", "son", "daughter", "paternal_uncle", "paternal_aunt",
      "maternal_uncle", "maternal_aunt", "nephew", "niece"
    ]),
    birthYear: z.number().min(1800).max(new Date().getFullYear()).optional(),
    status: z.enum(["living", "deceased"]).optional(),
    notes: z.string().max(500, "Notes too long").optional(),
  })
  .omit({
    id: true,
    createdAt: true,
    updatedAt: true,
  });

export type InsertFamilyMember = z.infer<typeof insertFamilyMemberSchema>;
export type FamilyMember = typeof familyMembers.$inferSelect;

// Cricket Tournament Schema
export const cricketTournaments = pgTable("cricket_tournaments", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(), // પ્રજાપતિ પ્રીમિયમ લીગ-2025
  season: text("season").notNull(), // ક્રિકેટ ટુર્નામેન્ટ સિઝન-5
  year: integer("year").notNull(),
  startDate: date("start_date"),
  endDate: date("end_date"),
  registrationStartDate: date("registration_start_date"),
  registrationEndDate: date("registration_end_date"),
  maxTeams: integer("max_teams").default(16),
  registrationFee: text("registration_fee").default("500"),
  status: text("status").default("upcoming").notNull(), // upcoming, ongoing, completed
  description: text("description"),
  rules: text("rules"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const cricketTeams = pgTable("cricket_teams", {
  id: serial("id").primaryKey(),
  tournamentId: integer("tournament_id").notNull().references(() => cricketTournaments.id),
  teamName: text("team_name").notNull(),
  captainName: text("captain_name").notNull(),
  captainMobile: varchar("captain_mobile", { length: 15 }).notNull(),
  viceCaptainName: text("vice_captain_name"),
  captainPanCard: varchar("captain_pan_card", { length: 10 }),
  totalPlayers: integer("total_players").default(0),
  registrationStatus: text("registration_status").default("pending").notNull(), // pending, approved, rejected
  paymentStatus: text("payment_status").default("pending").notNull(), // pending, paid, failed
  paymentReference: text("payment_reference"),
  paymentAmount: text("payment_amount").default("500"),
  adminComment: text("admin_comment"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  createdBy: integer("created_by").references(() => users.id),
});

export const cricketPlayers = pgTable("cricket_players", {
  id: serial("id").primaryKey(),
  teamId: integer("team_id").notNull().references(() => cricketTeams.id),
  playerNumber: integer("player_number").notNull(), // 1-12
  playerName: text("player_name").notNull(),
  mobileNumber: varchar("mobile_number", { length: 15 }),
  tshirtSize: varchar("tshirt_size", { length: 5 }).notNull(), // S, M, L, XL, XXL, XXXL
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// T-shirt sizes enum for validation
export const TshirtSizes = {
  S: "S",
  M: "M", 
  L: "L",
  XL: "XL",
  XXL: "XXL",
  XXXL: "XXXL"
} as const;

export const insertCricketTournamentSchema = createInsertSchema(cricketTournaments)
  .extend({
    name: z.string().min(3, "Tournament name must be at least 3 characters").max(100, "Name too long"),
    season: z.string().min(3, "Season must be at least 3 characters").max(50, "Season too long"),
    year: z.number().min(2020).max(2050),
    startDate: z.union([z.string(), z.date()]).transform((val) => {
      if (val instanceof Date) return val;
      return new Date(val);
    }).optional(),
    endDate: z.union([z.string(), z.date()]).transform((val) => {
      if (val instanceof Date) return val;
      return new Date(val);
    }).optional(),
    registrationStartDate: z.union([z.string(), z.date()]).transform((val) => {
      if (val instanceof Date) return val;
      return new Date(val);
    }).optional(),
    registrationEndDate: z.union([z.string(), z.date()]).transform((val) => {
      if (val instanceof Date) return val;
      return new Date(val);
    }).optional(),
    maxTeams: z.number().min(4).max(64).optional(),
    registrationFee: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid fee amount").optional(),
    description: z.string().max(500, "Description too long").optional(),
    rules: z.string().max(1000, "Rules too long").optional(),
  })
  .omit({
    id: true,
    status: true,
    isActive: true,
    createdAt: true,
    updatedAt: true,
  });

export const insertCricketTeamSchema = createInsertSchema(cricketTeams)
  .extend({
    teamName: z.string().min(3, "Team name must be at least 3 characters").max(50, "Team name too long"),
    captainName: z.string().min(2, "Captain name must be at least 2 characters").max(100, "Name too long"),
    captainMobile: z.string()
      .min(10, "Mobile number must be at least 10 digits")
      .max(15, "Mobile number cannot exceed 15 digits")
      .regex(/^[0-9+\-\s]+$/, "Invalid mobile number format"),
    viceCaptainName: z.string().min(2, "Vice captain name must be at least 2 characters").max(100, "Name too long").optional(),
    captainPanCard: z.string()
      .length(10, "PAN card must be exactly 10 characters")
      .regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, "Invalid PAN card format")
      .optional(),
    paymentAmount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid amount").optional(),
  })
  .omit({
    id: true,
    totalPlayers: true,
    registrationStatus: true,
    paymentStatus: true,
    paymentReference: true,
    adminComment: true,
    createdAt: true,
    updatedAt: true,
  });

export const insertCricketPlayerSchema = createInsertSchema(cricketPlayers)
  .extend({
    playerNumber: z.number().min(1).max(15),
    playerName: z.string().min(2, "Player name must be at least 2 characters").max(100, "Name too long"),
    mobileNumber: z.string()
      .min(10, "Mobile number must be at least 10 digits")
      .max(15, "Mobile number cannot exceed 15 digits")
      .regex(/^[0-9+\-\s]+$/, "Invalid mobile number format")
      .optional(),
    tshirtSize: z.enum(["S", "M", "L", "XL", "XXL", "XXXL"]),
  })
  .omit({
    id: true,
    createdAt: true,
    updatedAt: true,
  });

export type InsertCricketTournament = z.infer<typeof insertCricketTournamentSchema>;
export type CricketTournament = typeof cricketTournaments.$inferSelect;
export type InsertCricketTeam = z.infer<typeof insertCricketTeamSchema>;
export type CricketTeam = typeof cricketTeams.$inferSelect;
export type InsertCricketPlayer = z.infer<typeof insertCricketPlayerSchema>;
export type CricketPlayer = typeof cricketPlayers.$inferSelect;

// Student Scholarship Registration
export const studentRegistrations = pgTable("student_registrations", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  name: text("name").notNull(),
  surname: text("surname").notNull(),
  email: text("email"),
  fatherName: text("father_name").notNull(),
  mobileNo: varchar("mobile_no", { length: 15 }).notNull().unique(),
  address: text("address").notNull(),
  grade: text("grade").notNull(), // 10th, 12th, Graduate/Post-graduate, Diploma Engineering
  branchName: text("branch_name"), // For graduates
  boardUniversity: text("board_university").notNull(),
  totalMarks: integer("total_marks").notNull(),
  obtainedMarks: integer("obtained_marks").notNull(),
  percentage: integer("percentage").notNull(),
  marksheetUrl: text("marksheet_url"),
  opinion: text("opinion").notNull(),
  suggestions: text("suggestions"),
  status: text("status").default("pending").notNull(), // pending, approved, rejected
  adminComment: text("admin_comment"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertStudentRegistrationSchema = createInsertSchema(studentRegistrations)
  .extend({
    name: z.string().min(2, "Name must be at least 2 characters").max(100),
    surname: z.string().min(2, "Surname must be at least 2 characters").max(100),
    email: z.string().email("Valid email required").optional().or(z.literal("")),
    fatherName: z.string().min(2, "Father's name must be at least 2 characters").max(100),
    mobileNo: z.string()
      .min(10, "Mobile number must be at least 10 digits")
      .max(15, "Mobile number cannot exceed 15 digits")
      .regex(/^[0-9+\-\s]+$/, "Invalid mobile number format"),
    address: z.string().min(10, "Address must be at least 10 characters").max(500),
    grade: z.enum(["10th", "12th", "Graduate/Post-graduate", "Diploma Engineering"]),
    branchName: z.string().max(100).optional(),
    boardUniversity: z.string().min(2, "Board/University required").max(100),
    totalMarks: z.number().int().min(1, "Total marks must be greater than 0").max(2147483647),
    obtainedMarks: z.number().int().min(0, "Obtained marks cannot be negative").max(2147483647),
    percentage: z.number().int().min(0).max(100),
    opinion: z.string().min(10, "Opinion must be at least 10 characters").max(1000),
    suggestions: z.string().max(500).optional(),
  })
  .omit({
    id: true,
    userId: true,
    status: true,
    adminComment: true,
    marksheetUrl: true,
    createdAt: true,
    updatedAt: true,
  });

export type InsertStudentRegistration = z.infer<typeof insertStudentRegistrationSchema>;
export type StudentRegistration = typeof studentRegistrations.$inferSelect;
export const STUDENT_MARKSHEET_MAX_BYTES = 5 * 1024 * 1024;

// Payment Collection System
export const paymentRequests = pgTable("payment_requests", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  mobileNo: varchar("mobile_no", { length: 15 }).notNull(),
  location: varchar("location", { length: 200 }),
  amount: integer("amount").notNull(),
  purpose: text("purpose"),
  receiptNumber: varchar("receipt_number", { length: 20 }),
  qrCodeGenerated: boolean("qr_code_generated").default(true),
  paymentStatus: text("payment_status").default("pending").notNull(), // pending, completed
  adminNote: text("admin_note"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertPaymentRequestSchema = createInsertSchema(paymentRequests)
  .extend({
    name: z.string().min(2, "નામ ઓછામાં ઓછા 2 અક્ષરો હોવા જોઈએ").max(100),
    mobileNo: z.string()
      .min(10, "મોબાઇલ નંબર ઓછામાં ઓછા 10 અંકો હોવા જોઈએ")
      .max(15, "મોબાઇલ નંબર 15 અંકોથી વધુ ન હોવો જોઈએ")
      .regex(/^[0-9+\-\s]+$/, "અમાન્ય મોબાઇલ નંબર ફોર્મેટ"),
    location: z.string().max(200).optional(),
    amount: z.number().min(1, "રકમ ઓછામાં ઓછી 1 હોવી જોઈએ"),
    purpose: z.string().max(500).optional(),
  })
  .omit({
    id: true,
    qrCodeGenerated: true,
    paymentStatus: true,
    adminNote: true,
    createdAt: true,
    updatedAt: true,
  });

export type InsertPaymentRequest = z.infer<typeof insertPaymentRequestSchema>;
export type PaymentRequest = typeof paymentRequests.$inferSelect;

// Board Exam Student Registration (10th/12th)
export const boardStudents = pgTable("board_students", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  fatherName: varchar("father_name", { length: 100 }).notNull(),
  surname: varchar("surname", { length: 100 }).notNull(),
  mobileNo: varchar("mobile_no", { length: 15 }).notNull(),
  std: varchar("std", { length: 10 }).notNull(), // 10 or 12
  board: varchar("board", { length: 50 }).notNull(), // Gujarat Board, CBSE Board, Other
  address: text("address").notNull(),
  areaTaluka: varchar("area_taluka", { length: 100 }).notNull(),
  higherStudyGoal: text("higher_study_goal"), // ઉચ્ચ અભ્યાસ માટેનું ધ્યેય
  societyOpinion: text("society_opinion"), // સમાજ માટે અભિપ્રાય
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertBoardStudentSchema = createInsertSchema(boardStudents)
  .extend({
    name: z.string().min(2, "નામ ઓછામાં ઓછા 2 અક્ષરો હોવા જોઈએ").max(100),
    fatherName: z.string().min(2, "પિતાનું નામ ઓછામાં ઓછા 2 અક્ષરો હોવા જોઈએ").max(100),
    surname: z.string().min(2, "અટક ઓછામાં ઓછા 2 અક્ષરો હોવા જોઈએ").max(100),
    mobileNo: z.string()
      .min(10, "મોબાઇલ નંબર ઓછામાં ઓછા 10 અંકો હોવા જોઈએ")
      .max(15, "મોબાઇલ નંબર 15 અંકોથી વધુ ન હોવો જોઈએ")
      .regex(/^[0-9+\-\s]+$/, "અમાન્ય મોબાઇલ નંબર ફોર્મેટ"),
    std: z.enum(["10", "12"], { errorMap: () => ({ message: "ધોરણ 10 અથવા 12 પસંદ કરો" }) }),
    board: z.enum(["Gujarat Board", "CBSE Board", "Other"], { errorMap: () => ({ message: "બોર્ડ પસંદ કરો" }) }),
    address: z.string().min(5, "સરનામું ઓછામાં ઓછા 5 અક્ષરો હોવા જોઈએ").max(500),
    areaTaluka: z.string().min(2, "વિસ્તાર/તાલુકો પસંદ કરો").max(100),
    higherStudyGoal: z.string().max(1000).optional(),
    societyOpinion: z.string().max(1000).optional(),
  })
  .omit({
    id: true,
    createdAt: true,
  });

export type InsertBoardStudent = z.infer<typeof insertBoardStudentSchema>;
export type BoardStudent = typeof boardStudents.$inferSelect;

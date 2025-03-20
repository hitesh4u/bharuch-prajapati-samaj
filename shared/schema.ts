import { pgTable, text, integer, varchar, date, boolean, timestamp, serial, jsonb, time } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Add users table for authentication
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: varchar("username", { length: 15 }).notNull().unique("users_username_key"), // Modified for mobile number
  password: text("password").notNull(),
  email: text("email").notNull().unique("users_email_key"),
  role: text("role").default("user").notNull(),
  isApproved: boolean("is_approved").default(false),
  isBlocked: boolean("is_blocked").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  adminComment: text("admin_comment"),
  profileViewLimit: integer("profile_view_limit"),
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
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type UpdateUserStatus = z.infer<typeof updateUserStatusSchema>;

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

export const insertDonorSchema = createInsertSchema(donors)
  .omit({
    id: true,
  })
  .extend({
    isActive: z.boolean().optional().default(true),
  });

export const searchDonorSchema = z.object({
  name: z.string().optional(),
  bloodType: z.string().optional(),
  location: z.string().optional(),
  sex: z.string().optional(),
  ageRange: z.object({
    min: z.number().optional(),
    max: z.number().optional(),
  }).optional(),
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
  isApproved: boolean("is_approved").default(false),
  isRejected: boolean("is_rejected").default(false),
  isPending: boolean("is_pending").default(true),
  isVisible: boolean("is_visible").default(true),
  adminComment: text("admin_comment"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  userId: integer("user_id").references(() => users.id),
});

export const insertMatrimonialProfileSchema = createInsertSchema(matrimonialProfiles)
  .extend({
    birthDate: z.string().transform((str) => new Date(str)),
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
    fatherName: z.string().optional(),
    fatherOccupation: z.string().optional(),
    motherName: z.string().optional(),
    motherOccupation: z.string().optional(),
    siblings: z.array(siblingSchema).optional(),
    userId: z.number().optional(),
  })
  .omit({
    id: true,
    isActive: true,
    isApproved: true,
    isRejected: true,
    isPending: true,
    isVisible: true,
    adminComment: true,
    createdAt: true,
    updatedAt: true,
    profilePhoto: true,
    photos: true,
    uniqueId: true,
  });

export const searchMatrimonialProfileSchema = z.object({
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
  isApproved: z.boolean(),
  isRejected: z.boolean(),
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

// Simplified career guidance registration table with enhanced fields
export const careerGuidanceRegistrations = pgTable("career_guidance_registrations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  standard: text("standard").notNull(), // Current class/standard
  age: integer("age").notNull(),
  gender: text("gender").notNull(),
  address: text("address").notNull(),
  mobileNo: varchar("mobile_no", { length: 15 }).notNull(),
  parentName: text("parent_name").notNull(),
  parentMobileNo: varchar("parent_mobile_no", { length: 15 }).notNull(),
  email: text("email"),
  location: text("location").notNull(),

  // Academic Information
  currentSchool: text("current_school").notNull(),
  stream: text("stream"), // Science, Commerce, Arts
  lastExamPercentage: text("last_exam_percentage"),
  strongSubjects: text("strong_subjects").array(),
  weakSubjects: text("weak_subjects").array(),

  // Career Related
  careerInterests: text("career_interests").array(),
  reasonForInterest: text("reason_for_interest").notNull(),
  higherEducationGoal: text("higher_education_goal").notNull(),

  // Extra Information
  hobbies: text("hobbies").array(),
  achievements: text("achievements").array(),
  extracurricularActivities: text("extracurricular_activities").array(),

  // Financial Information
  familyIncome: text("family_income"),
  needScholarship: boolean("need_scholarship").default(false),

  // Additional Fields
  healthIssues: text("health_issues"),
  languagesKnown: text("languages_known").array(),
  computerSkills: text("computer_skills"),

  // Feedback
  expectationsFromCounseling: text("expectations_from_counseling").notNull(),
  parentsFeedback: text("parents_feedback"),

  registeredAt: timestamp("registered_at").defaultNow(),
});

export const insertCareerGuidanceRegistrationSchema = createInsertSchema(careerGuidanceRegistrations)
  .extend({
    location: z.enum([
      "Bharuch",
      "Ankleshwer",
      "Gadkhol_Mandva_Andara",
      "Hasot",
      "Jambuser",
      "Valia",
      "Zadeshwar",
      "Jhagadia"
    ]),
    age: z.number().min(10).max(25),
    gender: z.enum(["male", "female", "other"]),
    email: z.string().email().optional(),
    stream: z.string().optional(),
    lastExamPercentage: z.string().optional(),
    strongSubjects: z.array(z.string()).optional(),
    weakSubjects: z.array(z.string()).optional(),
    careerInterests: z.array(z.string()).optional(),
    hobbies: z.array(z.string()).optional(),
    achievements: z.array(z.string()).optional(),
    extracurricularActivities: z.array(z.string()).optional(),
    familyIncome: z.string().optional(),
    needScholarship: z.boolean().optional(),
    healthIssues: z.string().optional(),
    languagesKnown: z.array(z.string()).optional(),
    computerSkills: z.string().optional(),
    parentsFeedback: z.string().optional(),
  })
  .omit({
    id: true,
    registeredAt: true,
  });

export type InsertCareerGuidanceRegistration = z.infer<typeof insertCareerGuidanceRegistrationSchema>;
export type CareerGuidanceRegistration = typeof careerGuidanceRegistrations.$inferSelect;
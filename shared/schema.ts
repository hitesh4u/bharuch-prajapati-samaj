import { pgTable, text, integer, varchar, date, boolean, timestamp, time, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Add users table for authentication
export const users = pgTable("users", {
  id: integer("id").primaryKey().notNull(),
  username: text("username").notNull().unique("users_username_key"),
  password: text("password").notNull(),
  email: text("email").notNull().unique("users_email_key"),
  role: text("role").default("user").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  role: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const donors = pgTable("donors", {
  id: integer("id").primaryKey().notNull(),
  name: text("name").notNull(),
  bloodType: varchar("blood_type", { length: 10 }).notNull(),
  contact: varchar("contact", { length: 15 }).notNull(),
  location: text("location").notNull(),
  age: text("age").notNull(),
  sex: varchar("sex", { length: 1 }).notNull(),
  lastDonation: text("last_donation"),
  isActive: boolean("is_active").default(true).notNull(),
});

export const insertDonorSchema = createInsertSchema(donors).pick({
  name: true,
  bloodType: true,
  contact: true,
  location: true,
  age: true,
  sex: true,
  lastDonation: true,
  isActive: true,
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
  id: integer("id").primaryKey().notNull(),
  name: text("name").notNull(),
  gender: varchar("gender", { length: 1 }).notNull(),
  birthDate: date("birth_date").notNull(),
  birthTime: time("birth_time"),
  height: text("height").notNull(),
  weight: text("weight"),
  bloodGroup: varchar("blood_group", { length: 10 }),
  isVegetarian: boolean("is_vegetarian").default(false),
  education: text("education").notNull(),
  occupation: text("occupation").notNull(),
  income: text("income").notNull(),
  location: text("location").notNull(),
  maritalStatus: text("marital_status").notNull(),
  about: text("about").notNull(),
  expectations: text("expectations"),

  // Parent Information
  fatherName: text("father_name"),
  fatherOccupation: text("father_occupation"),
  motherName: text("mother_name"),
  motherOccupation: text("mother_occupation"),

  // Siblings Information
  siblings: jsonb("siblings").array(),

  profilePhoto: text("profile_photo"),
  photos: text("photos").array(),
  contact: varchar("contact", { length: 15 }).notNull().unique("matrimonial_profiles_contact_key"),
  email: text("email").notNull().unique("matrimonial_profiles_email_key"),
  isActive: boolean("is_active").default(true),
  isApproved: boolean("is_approved").default(false),
  isRejected: boolean("is_rejected").default(false),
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
    weight: z.string().optional(),
    bloodGroup: z.string().optional(),
    isVegetarian: z.boolean().optional(),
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
    isVisible: true,
    adminComment: true,
    createdAt: true,
    updatedAt: true,
    profilePhoto: true,
    photos: true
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
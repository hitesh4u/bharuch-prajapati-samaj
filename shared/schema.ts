import { pgTable, text, serial, varchar, date, boolean, timestamp, time } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const donors = pgTable("donors", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  bloodType: varchar("blood_type", { length: 10 }).notNull(),
  contact: varchar("contact", { length: 15 }).notNull(),
  location: text("location").notNull(),
  age: text("age").notNull(),
  sex: varchar("sex", { length: 1 }).notNull(),
  lastDonation: text("last_donation"),
});

export const insertDonorSchema = createInsertSchema(donors).pick({
  name: true,
  bloodType: true,
  contact: true,
  location: true,
  age: true,
  sex: true,
  lastDonation: true,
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

export const matrimonialProfiles = pgTable("matrimonial_profiles", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  gender: varchar("gender", { length: 1 }).notNull(),
  birthDate: date("birth_date").notNull(),
  birthTime: time("birth_time"),
  height: text("height").notNull(),
  education: text("education").notNull(),
  occupation: text("occupation").notNull(),
  income: text("income").notNull(),
  location: text("location").notNull(),
  maritalStatus: text("marital_status").notNull(),
  about: text("about").notNull(),
  expectations: text("expectations"),
  profilePhoto: text("profile_photo"),
  photos: text("photos").array(),
  contact: varchar("contact", { length: 15 }).notNull().unique("matrimonial_profiles_contact_key"),
  email: text("email").notNull().unique("matrimonial_profiles_email_key"),
  isActive: boolean("is_active").default(true),
  isApproved: boolean("is_approved").default(false),
  isRejected: boolean("is_rejected").default(false),
  isVisible: boolean("is_visible").default(true), // New field for visibility
  adminComment: text("admin_comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMatrimonialProfileSchema = createInsertSchema(matrimonialProfiles)
  .extend({
    birthDate: z.string().transform((str) => new Date(str)),
    birthTime: z.string().optional(),
  })
  .omit({
    id: true,
    isActive: true,
    isApproved: true,
    isRejected: true,
    isVisible: true,
    adminComment: true,
    createdAt: true,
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

export const approveProfileSchema = z.object({
  isApproved: z.boolean(),
  adminComment: z.string().optional(),
  isVisible: z.boolean().optional(),
});
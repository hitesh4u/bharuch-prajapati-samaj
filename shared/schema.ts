import { pgTable, text, serial, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const donors = pgTable("donors", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  bloodType: varchar("blood_type", { length: 10 }).notNull(), // Increased length to handle "+ Ve" format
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
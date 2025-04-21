import { Router } from "express";
import { z } from "zod";
import { db } from "../db";
import { notebookRegistrations } from "@shared/schema";

const router = Router();

// Define validation schema for notebook registration
const registrationSchema = z.object({
  name: z.string().min(2),
  contactNumber: z.string().min(10).max(15).regex(/^[0-9+\-\s]+$/),
  area: z.string().min(2),
  dazonQuantity: z.number().min(1).max(100),
  address: z.string().min(5),
});

// POST endpoint to register for notebooks
router.post("/register", async (req, res) => {
  try {
    // Validate request body
    const validatedData = registrationSchema.parse(req.body);
    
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
      })
      .returning();
    
    res.status(201).json(registration);
  } catch (error) {
    console.error("Error registering for notebook:", error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: "Failed to register for notebook" });
  }
});

// GET endpoint to retrieve all registrations (admin access)
router.get("/registrations", async (req, res) => {
  try {
    // Check if user is admin
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized access" });
    }
    
    const registrations = await db.select().from(notebookRegistrations).orderBy(notebookRegistrations.dateCreated, "desc");
    res.json(registrations);
  } catch (error) {
    console.error("Error fetching notebook registrations:", error);
    res.status(500).json({ error: "Failed to fetch notebook registrations" });
  }
});

export default router;
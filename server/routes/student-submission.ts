import type { Express, RequestHandler } from "express";
import { eq } from "drizzle-orm";
import multer from "multer";
import {
  insertStudentRegistrationSchema,
  studentRegistrations,
  STUDENT_MARKSHEET_MAX_BYTES,
} from "@shared/schema";
import type { db } from "../db";

const readSubmission = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: STUDENT_MARKSHEET_MAX_BYTES, files: 1, fields: 1, fieldSize: 16 * 1024, parts: 3 },
}).single("marksheet");

const parseSubmission: RequestHandler = (req, res, next) => {
  readSubmission(req, res, (error) => {
    if (error?.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ error: "Marksheet must be 5 MB or smaller." });
    }
    if (error) {
      return res.status(400).json({ error: "Invalid student registration upload." });
    }
    next();
  });
};

function marksheetMime(bytes: Buffer) {
  if (bytes.subarray(0, 5).toString("ascii") === "%PDF-") return "application/pdf";
  if (bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) return "image/png";
  if (bytes.subarray(0, 3).equals(Buffer.from("ffd8ff", "hex"))) return "image/jpeg";
  return null;
}

export function registerStudentSubmission(app: Express, database: typeof db) {
  const windowMs = 15 * 60_000;
  let resetAt = 0;
  const attempts = new Map<string, number>();

  const allowSubmission: RequestHandler = (req, res, next) => {
    // Require a non-simple header so a third-party page cannot submit a credentialed HTML form.
    if (!req.is("multipart/form-data") || req.get("X-Student-Registration") !== "1") {
      return res.status(400).json({ error: "Submit your details using the Student Registration form." });
    }

    const now = Date.now();
    if (now >= resetAt) {
      attempts.clear();
      resetAt = now + windowMs;
    }
    const key = req.ip ?? req.socket.remoteAddress ?? "unknown";
    const count = attempts.get(key) ?? 0;
    if (count >= 20 || (count === 0 && attempts.size >= 10_000)) {
      res.setHeader("Retry-After", Math.ceil((resetAt - now) / 1000));
      return res.status(429).json({ error: "Too many attempts. Please try again in a few minutes." });
    }
    attempts.set(key, count + 1);
    next();
  };

  app.post("/api/student-registrations", allowSubmission, parseSubmission, async (req, res) => {
    let details: unknown;
    try {
      details = JSON.parse(req.body.details);
    } catch {
      return res.status(400).json({ error: "Invalid registration details." });
    }

    const result = insertStudentRegistrationSchema.safeParse(details);
    if (!result.success) {
      return res.status(400).json({ error: "Please check your registration details." });
    }

    let marksheetUrl: string | undefined;
    if (req.file) {
      const mime = marksheetMime(req.file.buffer);
      if (!mime || mime !== req.file.mimetype) {
        return res.status(400).json({ error: "Choose a PDF, JPG or PNG marksheet." });
      }
      marksheetUrl = `data:${mime};base64,${req.file.buffer.toString("base64")}`;
    }

    const userId = req.isAuthenticated() ? req.user!.id : null;
    const values = { ...result.data, ...(marksheetUrl === undefined ? {} : { marksheetUrl }) };
    const duplicate = () => res.status(409).json({
      error: "This mobile number cannot be used for a new registration. Contact the admin if you already registered.",
    });

    try {
      // Only an authenticated owner can update a record. Never claim one by mobile number.
      if (userId !== null) {
        const [updated] = await database.update(studentRegistrations)
          .set({ ...values, updatedAt: new Date() })
          .where(eq(studentRegistrations.userId, userId))
          .returning({ id: studentRegistrations.id });
        if (updated) return res.json({ success: true });
      }

      const [created] = await database.insert(studentRegistrations)
        .values({ ...values, userId })
        .onConflictDoNothing({ target: studentRegistrations.mobileNo })
        .returning({ id: studentRegistrations.id });
      if (!created) return duplicate();
      return res.status(201).json({ success: true });
    } catch (error) {
      // Database errors may contain submitted details, so only log the error code.
      const failure = error as { code?: string; cause?: { code?: string } };
      const code = failure.cause?.code ?? failure.code;
      if (code === "23505") return duplicate();
      console.error("Error saving student registration:", code ?? "unknown database error");
      return res.status(500).json({ error: "Failed to save registration. Please try again." });
    }
  });
}

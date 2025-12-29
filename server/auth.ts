import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express, json as expressJson } from "express";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { db } from "./db";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";
import MemoryStore from "memorystore";
import pgSession from "connect-pg-simple";
import pg from "pg";

const MemoryStoreSession = MemoryStore(session);
const PgSession = pgSession(session);
const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  // Check if password is in old bcrypt format (needs migration)
  if (stored.startsWith('$2b$') || stored.startsWith('$2a$')) {
    console.log("Warning: User has old bcrypt password format, needs password reset by admin");
    return false; // Force login failure for bcrypt passwords
  }
  
  const parts = stored.split(".");
  if (parts.length !== 2) {
    console.log("Warning: Invalid password format in database");
    return false;
  }
  
  const [hashed, salt] = parts;
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

// Add a function to update user password
export async function updateUserPassword(userId: number, newPassword: string) {
  const hashedPassword = await hashPassword(newPassword);
  const [updatedUser] = await db
    .update(users)
    .set({ password: hashedPassword })
    .where(eq(users.id, userId))
    .returning();

  return updatedUser;
}

export function setupAuth(app: Express) {
  const isProduction = process.env.NODE_ENV === "production";
  
  // Create session store - use PostgreSQL in production for persistence
  let sessionStore;
  if (isProduction && process.env.DATABASE_URL) {
    const pgPool = new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false }
    });
    sessionStore = new PgSession({
      pool: pgPool,
      tableName: 'user_sessions',
      createTableIfMissing: true
    });
    console.log("Using PostgreSQL session store for production");
  } else {
    sessionStore = new MemoryStoreSession({
      checkPeriod: 86400000 // prune expired entries every 24h
    });
    console.log("Using MemoryStore session store for development");
  }
  
  const sessionSettings: session.SessionOptions = {
    secret: process.env.SESSION_SECRET || "your-secret-key",
    resave: false,
    saveUninitialized: false,
    store: sessionStore,
    cookie: {
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      secure: isProduction, // Use secure cookies in production (HTTPS)
      httpOnly: true,
      sameSite: isProduction ? "none" : "lax" // Allow cross-site cookies in production
    },
    proxy: isProduction // Trust first proxy in production
  };
  
  // Trust proxy in production for secure cookies behind reverse proxy
  if (isProduction) {
    app.set('trust proxy', 1);
  }

  // Add json middleware before session and passport
  app.use(expressJson());

  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  // Error handling middleware to ensure JSON responses
  app.use((err: any, req: any, res: any, next: any) => {
    console.error('Error:', err);
    res.status(err.status || 500).json({
      error: err.message || 'Internal server error'
    });
  });

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const [user] = await db.select().from(users).where(eq(users.username, username));
        if (!user || !(await comparePasswords(password, user.password))) {
          console.log("Login failed: Invalid credentials for user:", username);
          return done(null, false, { message: "Invalid credentials" });
        }
        const { password: _, ...userWithoutPassword } = user;
        console.log("Login successful for user:", username, "accountability:", user.accountabilityAcknowledged);
        return done(null, userWithoutPassword);
      } catch (err) {
        console.error("Login error:", err);
        return done(err);
      }
    })
  );

  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: number, done) => {
    try {
      const [user] = await db.select().from(users).where(eq(users.id, id));
      if (!user) {
        console.error("User not found during deserialization:", id);
        return done(null, false);
      }
      const { password: _, ...userWithoutPassword } = user;
      console.log("Deserializing user with accountability status:", { id: user.id, username: user.username, accountabilityAcknowledged: user.accountabilityAcknowledged });
      done(null, userWithoutPassword);
    } catch (err) {
      console.error("Deserialize error:", err);
      done(err);
    }
  });

  // Authentication routes
  app.post("/api/register", async (req, res) => {
    // Ensure JSON response
    res.setHeader('Content-Type', 'application/json');

    try {
      console.log("Registration attempt with data:", {
        username: req.body.username,
        email: req.body.email,
        // omit password for security
      });

      // Validate required fields
      if (!req.body.username || !req.body.password || !req.body.email) {
        const error = "Missing required fields";
        console.error("Registration error:", error);
        return res.status(400).json({ error });
      }

      // Check if username already exists
      const [existingUser] = await db
        .select()
        .from(users)
        .where(eq(users.username, req.body.username));

      if (existingUser) {
        const error = "Username already exists";
        console.error("Registration error:", error);
        return res.status(400).json({ error });
      }

      const hashedPassword = await hashPassword(req.body.password);

      console.log("Attempting to insert new user into database...");

      // Insert new user with default values and auto-approval
      const [user] = await db
        .insert(users)
        .values({
          username: req.body.username,
          password: hashedPassword,
          email: req.body.email,
          role: "user", // Default role
          isApproved: true, // Auto-approve new users
          isBlocked: false,
        })
        .returning();

      if (!user) {
        throw new Error("Failed to create user");
      }

      console.log("User created successfully:", {
        id: user.id,
        username: user.username,
        role: user.role,
      });
      
      // Send a notification to admins about new user registration
      try {
        const { sendNewUserRegisteredNotification } = await import('./utils/notifications');
        await sendNewUserRegisteredNotification(user);
        console.log("Admin notification sent for new user registration");
      } catch (notificationError) {
        console.error("Failed to send admin notification for new user:", notificationError);
        // Non-blocking, continue with registration
      }

      // Omit password from response
      const { password: _, ...userWithoutPassword } = user;

      // Log the user in after registration
      req.login(userWithoutPassword, (err) => {
        if (err) {
          console.error("Login after registration failed:", err);
          return res.status(500).json({ error: "Failed to login after registration" });
        }
        console.log("User logged in after registration:", { id: user.id });
        res.status(201).json(userWithoutPassword);
      });
    } catch (err: any) {
      console.error("Registration error:", err);
      // Ensure error response is also JSON
      return res.status(400).json({ 
        error: err.message || "Registration failed. Please try again." 
      });
    }
  });

  app.post("/api/login", (req, res, next) => {
    // Ensure JSON response
    res.setHeader('Content-Type', 'application/json');

    passport.authenticate('local', (err, user, info) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (!user) {
        return res.status(401).json({ error: info?.message || 'Invalid credentials' });
      }
      req.logIn(user, (err) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        return res.json(user);
      });
    })(req, res, next);
  });

  app.post("/api/logout", (req, res) => {
    req.logout(() => {
      res.sendStatus(200);
    });
  });

  app.get("/api/user", (req, res) => {
    // Ensure JSON response
    res.setHeader('Content-Type', 'application/json');
    if (req.isAuthenticated()) {
      res.json(req.user);
    } else {
      res.sendStatus(401);
    }
  });
  app.post("/api/change-password", async (req, res) => {
    if (!req.isAuthenticated() || !req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const { currentPassword, newPassword } = req.body;

    try {
      // Fetch full user record including password
      const [userWithPassword] = await db
        .select()
        .from(users)
        .where(eq(users.id, req.user.id));

      if (!userWithPassword) {
        return res.status(404).json({ message: "User not found" });
      }

      // Verify current password
      if (!(await comparePasswords(currentPassword, userWithPassword.password))) {
        return res.status(400).json({ message: "Current password is incorrect" });
      }

      // Hash new password
      const hashedPassword = await hashPassword(newPassword);

      // Update password in database
      const [updated] = await db
        .update(users)
        .set({ password: hashedPassword })
        .where(eq(users.id, req.user.id))
        .returning();

      if (!updated) {
        throw new Error("Failed to update password");
      }

      res.json({ message: "Password updated successfully" });
    } catch (err) {
      console.error("Password update error:", err);
      res.status(500).json({ message: "Failed to update password" });
    }
  });
}
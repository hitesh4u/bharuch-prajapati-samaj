import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { setupAuth } from "./auth";
import path from "path";
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { whatsappScheduler } from './whatsapp-scheduler';
import { notificationScheduler } from './notification-scheduler';
import { createServer } from 'http';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();

// Middleware order is crucial - add before any routes
app.use(express.json({ limit: '10mb' })); // Increased limit for large profile images
app.use(express.urlencoded({ extended: false, limit: '10mb' }));

// Set proper headers for all responses including CORS for deployment
app.use((req, res, next) => {
  // Enable CORS for deployed environments
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }
  
  if (req.path.startsWith('/api')) {
    res.setHeader('Content-Type', 'application/json');
  }
  
  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }
  
  next();
});

// Setup authentication - this adds auth routes and middleware
setupAuth(app);

// Logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      // Only log small responses or just the status for large responses
      if (capturedJsonResponse && Object.keys(capturedJsonResponse).length < 5) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  try {
    log("Starting server...");
    
    // Serve translation files
    app.use('/locales', express.static(path.join(__dirname, '..', 'client', 'public', 'locales')));
    
    // Serve uploads directory
    app.use('/uploads', express.static(path.join(__dirname, '..', 'public', 'uploads')));
    
    // Register all API routes FIRST, before any other middleware that might
    // have catch-all routes (especially Vite middleware)
    const server = registerRoutes(app);
    
    // Global error handler must be last
    app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
      console.error('Global error handler:', err);
      const status = err.status || err.statusCode || 500;
      const message = err.message || "Internal Server Error";

      // Always send JSON response for API routes
      if (_req.path.startsWith('/api')) {
        res.status(status).json({ error: message });
      } else {
        // For non-API routes, send the error page
        res.status(status).send(message);
      }
    });

    // Setup Vite middleware for development (AFTER registering API routes)
    if (app.get("env") === "development") {
      await setupVite(app, server);
    } else {
      // Calculate absolute paths for static files and index.html
      const distPath = path.join(__dirname, '..', 'dist', 'public');
      const indexPath = path.join(distPath, 'index.html');

      console.log('Production mode - serving static files from:', distPath);
      console.log('Index.html path:', indexPath);

      // Serve static files
      app.use(express.static(distPath));

      // Handle client-side routing
      app.get('*', (req, res, next) => {
        if (req.path.startsWith('/api')) {
          next();
        } else {
          console.log(`Serving index.html for path: ${req.path}`);
          res.sendFile(indexPath);
        }
      });
    }

    const PORT = parseInt(process.env.PORT || "5000");
    server.listen(PORT, "0.0.0.0", () => {
      log(`Server started and serving on 0.0.0.0:${PORT}`);
      log(`Environment: ${app.get("env") || 'development'}`);
      log(`Repl URL: ${process.env.REPL_SLUG ? `https://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co` : 'localhost'}`);

      // Start the WhatsApp broadcast scheduler
      whatsappScheduler.start();

      // Start the notification scheduler
      notificationScheduler.start();
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
})();
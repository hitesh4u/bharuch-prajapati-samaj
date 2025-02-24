import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production"]).default("development"),
  PORT: z.number().default(5000),
  DATABASE_URL: z.string(),
  API_URL: z.string().default("/api"),
});

// Environment specific configurations
const configs = {
  development: {
    apiUrl: "/api",  // Relative URL for Replit preview
    baseUrl: "",     // Empty as we're using Replit preview URL
    enableLogs: true,
    corsOrigin: "*",
    dbPoolSize: 20,
    cacheEnabled: false,
    maxUploadSize: "5mb",
    rateLimiting: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100 // limit each IP to 100 requests per windowMs
    }
  },
  production: {
    apiUrl: "https://bharuchprajapatisamaj.com/api", // Custom domain API URL
    baseUrl: "https://bharuchprajapatisamaj.com", // Custom domain base URL
    enableLogs: false,
    corsOrigin: process.env.CORS_ORIGIN || "https://bharuchprajapatisamaj.com",
    dbPoolSize: 50,
    cacheEnabled: true,
    maxUploadSize: "10mb",
    rateLimiting: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 250 // limit each IP to 250 requests per windowMs
    }
  },
};

export type Env = z.infer<typeof envSchema>;

// Parse and validate environment variables
const env = envSchema.parse({
  ...process.env,
  PORT: process.env.PORT ? parseInt(process.env.PORT) : undefined,
  NODE_ENV: process.env.NODE_ENV || "development",
});

// Get environment specific config
export const config = {
  ...env,
  ...configs[env.NODE_ENV],
  // Add environment detection helpers
  isDevelopment: env.NODE_ENV === "development",
  isProduction: env.NODE_ENV === "production",
};
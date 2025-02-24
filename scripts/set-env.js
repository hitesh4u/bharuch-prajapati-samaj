import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Environment configurations
const environments = {
  development: {
    NODE_ENV: 'development',
    PORT: 5000,
    DATABASE_URL: process.env.DEV_DATABASE_URL,
    API_URL: 'http://localhost:5000/api',
    BASE_URL: 'http://localhost:5000',
  },
  production: {
    NODE_ENV: 'production',
    PORT: process.env.PORT || 5000,
    DATABASE_URL: process.env.PROD_DATABASE_URL,
    API_URL: '/api',
    BASE_URL: process.env.REPL_SLUG ? `https://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co` : '',
  }
};

// Get environment from command line argument
const env = process.argv[2];

if (!env || !environments[env]) {
  console.error('Please specify environment: development or production');
  process.exit(1);
}

// Create .env file with selected environment variables
const envContent = Object.entries(environments[env])
  .map(([key, value]) => `${key}=${value}`)
  .join('\n');

fs.writeFileSync(path.join(__dirname, '..', '.env'), envContent);
console.log(`Environment set to ${env}`);
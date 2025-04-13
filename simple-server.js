import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 5000;

// Basic middleware and route
app.use(express.json());

// Simple routes
app.get('/', (req, res) => {
  res.send(`
    <html>
      <head>
        <title>Prajapati Samaj - Simple Test Server</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
          h1 { color: #d97706; }
          .card { border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; margin: 16px 0; }
        </style>
      </head>
      <body>
        <h1>Prajapati Samaj Test Server</h1>
        <div class="card">
          <h2>Test Server Running Successfully</h2>
          <p>This confirms that our Express server can run on port 5000. The issue might be with the workflow configuration.</p>
        </div>
        <div class="card">
          <h2>Gujarati Text Test</h2>
          <p>Testing Gujarati character display: પ્રજાપતિ સમાજ, ભરૂચ</p>
        </div>
        <a href="/api/test">Test API Endpoint</a>
      </body>
    </html>
  `);
});

app.get('/api/test', (req, res) => {
  res.json({
    success: true,
    message: 'API endpoint working',
    gujaratiTest: 'પ્રજાપતિ સમાજ'
  });
});

// Start the server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Simple test server running on http://0.0.0.0:${PORT}`);
});
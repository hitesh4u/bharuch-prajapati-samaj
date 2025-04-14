// Simple Express server to test port configuration
import express from 'express';
const app = express();

// Define port (use Replit's expected port)
const PORT = 5000;

app.get('/', (req, res) => {
  res.send('Test server is running!');
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Test server running at http://0.0.0.0:${PORT}/`);
});
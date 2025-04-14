import express from 'express';

// Create a minimal Express app
const app = express();
const port = 5000;

// Configure a simple route
app.get('/', (req, res) => {
  res.send(`
    <html>
      <head>
        <title>Demo Server</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
          h1 { color: #333; }
          .success { color: green; font-weight: bold; }
        </style>
      </head>
      <body>
        <h1>Demo Server Running Successfully</h1>
        <p class="success">✓ Server is running on port ${port}</p>
        <p>This is a simple demonstration server to verify that the port configuration is working correctly.</p>
        <hr>
        <p>Server time: ${new Date().toLocaleString()}</p>
      </body>
    </html>
  `);
});

// Start the server
app.listen(port, '0.0.0.0', () => {
  console.log(`Demo server running at http://0.0.0.0:${port}`);
});
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Use port 3000 to avoid conflicts with our main server
const PORT = 3000;

const server = http.createServer((req, res) => {
  console.log(`Request received: ${req.url}`);
  
  if (req.url === '/' || req.url === '/index.html') {
    // Serve the test-page.html
    fs.readFile(path.join(__dirname, 'test-page.html'), (err, content) => {
      if (err) {
        console.error('Error loading test page:', err);
        res.writeHead(500);
        res.end(`Error loading test page: ${err.message}`);
        return;
      }
      
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(content);
    });
  } else {
    res.writeHead(404);
    res.end('Page not found');
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Demo server running on port ${PORT}`);
  console.log(`Open http://localhost:${PORT} to test the Gujarati donor search`);
});
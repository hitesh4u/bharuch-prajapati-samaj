// Simple HTTP server to test port binding
import http from 'http';

const PORT = 5000;

const server = http.createServer((req, res) => {
  res.writeHead(200, {'Content-Type': 'text/plain'});
  res.end('Port test successful\n');
});

server.on('error', (err) => {
  console.error('Server error:', err);
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use`);
  }
  process.exit(1);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Test server is now listening on port ${PORT}`);
  console.log(`http://0.0.0.0:${PORT}/`);
});
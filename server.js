/* Minimal static server for local preview: node server.js */
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = __dirname;
const envPort = Number(process.env.PORT);
const port = Number.isInteger(envPort) && envPort > 0 ? envPort : 4173;

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp'
};

http
  .createServer((request, response) => {
    const requested = decodeURIComponent((request.url || '/').split('?')[0]);
    const filePath = path.join(root, requested === '/' ? 'index.html' : requested);

    if (!filePath.startsWith(root)) {
      response.writeHead(403);
      response.end('Forbidden');
      return;
    }

    fs.readFile(filePath, (error, data) => {
      if (error) {
        response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        response.end('Not found');
        return;
      }
      response.writeHead(200, {
        'Content-Type': types[path.extname(filePath)] || 'application/octet-stream',
        'Cache-Control': 'no-store'
      });
      response.end(data);
    });
  })
  .listen(port, '127.0.0.1', () => {
    console.log('JS & DSA Lab running at http://127.0.0.1:' + port + ' (pid ' + process.pid + ')');
  });

/**
 * FixMate Production HTTP Server
 * Serves the React + TypeScript production build with zero npm dependencies.
 * Proxies /api/* requests directly to the Django REST Framework backend on port 8000.
 */

import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 3000;
const DJANGO_PORT = process.env.DJANGO_PORT || 8000;
const DIST_DIR = path.join(__dirname, 'frontend', 'dist');

process.on('uncaughtException', (err) => {
  console.warn('[Server Warning] Handled uncaught exception:', err.message);
});

process.on('unhandledRejection', (reason) => {
  console.warn('[Server Warning] Handled unhandled rejection:', reason);
});

const MIME_TYPES = {
  '.html': 'text/html; charset=UTF-8',
  '.js': 'text/javascript; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg'
};

const server = http.createServer((req, res) => {
  // 1. API Reverse Proxy to Django REST Framework
  if (req.url.startsWith('/api/')) {
    const fwdHeaders = { ...req.headers };
    fwdHeaders.host = `127.0.0.1:${DJANGO_PORT}`;
    delete fwdHeaders.connection;
    delete fwdHeaders['keep-alive'];

    const options = {
      hostname: '127.0.0.1',
      port: DJANGO_PORT,
      path: req.url,
      method: req.method,
      headers: fwdHeaders
    };

    const proxyReq = http.request(options, (proxyRes) => {
      res.writeHead(proxyRes.statusCode, {
        ...proxyRes.headers,
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
      });
      proxyRes.pipe(res);
    });

    proxyReq.on('error', (err) => {
      console.warn(`[Proxy Warning] Django backend unreachable on port ${DJANGO_PORT}: ${err.message}`);
      if (!res.headersSent) {
        res.writeHead(503, {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        });
        res.end(JSON.stringify({
          error: 'Django API service connecting',
          message: 'The Django REST Framework backend is initializing on port 8000.',
          code: 'DJANGO_STANDBY'
        }));
      }
    });

    req.on('error', (err) => {
      console.warn(`[Proxy Request Error] ${err.message}`);
    });

    res.on('error', (err) => {
      console.warn(`[Proxy Response Error] ${err.message}`);
    });

    req.pipe(proxyReq);
    return;
  }

  // Handle CORS preflight for all endpoints
  if (req.method === 'OPTIONS') {
    res.writeHead(200, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
    });
    res.end();
    return;
  }

  // 2. Static Assets & SPA Routing
  let cleanUrl = req.url.split('?')[0];
  if (cleanUrl === '/' || cleanUrl === '') {
    cleanUrl = '/index.html';
  }

  let filePath = path.join(DIST_DIR, cleanUrl);

  const isReadableFile = (candidate) => {
    try {
      return fs.statSync(candidate).isFile();
    } catch {
      return false;
    }
  };

  // Fallback to docs directory or SPA index.html. Directories must not be
  // read as files (e.g. /devices collides with a build directory).
  if (!isReadableFile(filePath)) {
    const docsPath = path.join(__dirname, 'docs', cleanUrl);
    filePath = isReadableFile(docsPath) ? docsPath : path.join(DIST_DIR, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end(`500 Internal Server Error: ${err.code}`);
    } else {
      res.writeHead(200, {
        'Content-Type': contentType,
        'Access-Control-Allow-Origin': '*'
      });
      res.end(content);
    }
  });
});

server.listen(PORT, () => {
  console.log(`================================================================`);
  console.log(` FIXMATE UNIVERSAL DEVICE REPAIR PLATFORM READY`);
  console.log(`================================================================`);
  console.log(` Web App:        http://localhost:${PORT}`);
  console.log(` API Proxy:      http://localhost:${PORT}/api/`);
  console.log(` Django Backend: http://127.0.0.1:${DJANGO_PORT}/api/`);
  console.log(` QA Stills:      http://localhost:${PORT}/qa-stills/contact-sheet.html`);
  console.log(` Open Graph:     http://localhost:${PORT}/og-preview.png`);
  console.log(`================================================================\n`);
});

'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8'
};

const ALLOWED_STATIC = new Set([
  '/index.html',
  '/styles.css',
  '/app.js',
  '/qr.js',
  '/sandboxes.js',
  '/manifest.json',
  '/sw.js',
  '/robots.txt',
  '/sitemap.xml',
  '/assets/hero-cosmos.jpg',
  '/assets/hero-cosmos.webp',
  '/assets/og-banner.jpg',
  '/assets/rks-banner.jpg',
  '/assets/rks-banner.webp',
  '/assets/rks-logo-badge.png',
  '/assets/rks-logo-badge.webp',
  '/assets/fb-feature.png',
  '/assets/fb-feature.webp',
  '/assets/fb-home.jpg',
  '/assets/fb-home.webp',
  '/assets/fb-trends.jpg',
  '/assets/fb-trends.webp',
  '/assets/fb-history.jpg',
  '/assets/fb-history.webp',
  '/assets/fb-backup.jpg',
  '/assets/fb-backup.webp',
  '/assets/icon-192.png',
  '/assets/icon-512.png'
]);

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  let reqPath = decodeURIComponent(url.pathname);

  if (reqPath === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  if (reqPath === '/') reqPath = '/index.html';

  // Restrict served files strictly to the app's public allowlist
  if (!ALLOWED_STATIC.has(reqPath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }

  const safePath = path.join(ROOT, path.normalize(reqPath).replace(/^(\.\.(\/|\\|$))+/, ''));
  if (!safePath.startsWith(ROOT)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.readFile(safePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }
    const ext = path.extname(safePath).toLowerCase();
    const headers = {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin'
    };
    if (reqPath.startsWith('/assets/')) {
      headers['Cache-Control'] = 'public, max-age=86400';
    } else {
      headers['Cache-Control'] = 'no-cache';
    }
    res.writeHead(200, headers);
    res.end(data);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`RKS UseVerse listening on http://localhost:${PORT}`);
});

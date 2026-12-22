import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from './config.js';
import { createApi } from './api.js';

const api = createApi();
const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const contentTypes = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };

const server = http.createServer((req, res) => {
  if (req.url?.startsWith('/api/')) {
    api.route(req, res).catch((error) => {
      if (!res.headersSent) { res.writeHead(500, { 'content-type': 'application/json' }); res.end(JSON.stringify({ error: 'Unexpected server error.' })); }
      console.error('Request failed:', error.message);
    });
    return;
  }
  serveStatic(req, res).catch(() => { res.writeHead(500); res.end('Unable to serve application.'); });
});

async function serveStatic(req, res) {
  if (!['GET', 'HEAD'].includes(req.method || 'GET')) { res.writeHead(405); res.end('Method not allowed.'); return; }
  if (!fs.existsSync(path.join(dist, 'index.html'))) { res.writeHead(503, { 'content-type': 'text/plain; charset=utf-8' }); res.end('Build the frontend first with npm run build.'); return; }
  const pathname = decodeURIComponent(new URL(req.url || '/', 'http://localhost').pathname);
  const candidate = path.resolve(dist, `.${pathname}`);
  const safeCandidate = candidate.startsWith(`${dist}${path.sep}`) ? candidate : path.join(dist, 'index.html');
  const file = fs.existsSync(safeCandidate) && fs.statSync(safeCandidate).isFile() ? safeCandidate : path.join(dist, 'index.html');
  res.writeHead(200, { 'content-type': contentTypes[path.extname(file)] || 'application/octet-stream', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' });
  if (req.method === 'HEAD') { res.end(); return; }
  fs.createReadStream(file).pipe(res);
}

server.listen(config.port, '127.0.0.1', () => console.log(`Last Night Discount app + API listening on port ${config.port}`));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close(() => { api.db.close(); process.exit(0); }));

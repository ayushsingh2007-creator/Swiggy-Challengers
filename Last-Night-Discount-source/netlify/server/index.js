import { createServer } from 'node:http';

// Netlify Server can write only to /tmp. This keeps the prototype API bootable
// there; the SQLite file is instance-local and can reset when the server sleeps.
process.env.DATABASE_PATH ||= '/tmp/last-night-discount.sqlite';

const { createApi } = await import('../../server/api.js');
const api = createApi();

const server = createServer((req, res) => {
  api.route(req, res).catch((error) => {
    if (!res.headersSent) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Unexpected server error.' }));
    }
    console.error('Request failed:', error.message);
  });
});

server.on('close', () => api.db.close());

export default server;

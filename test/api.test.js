import test from 'node:test';
import assert from 'node:assert/strict';
import { createDatabase } from '../server/db/database.js';

process.env.ADMIN_EMAIL = 'admin@example.test';
process.env.ADMIN_PASSWORD = 'test-only-password';
process.env.SESSION_SECRET = 'test-only-session-secret-which-is-long-enough';
process.env.AI_PROVIDER = 'gemini';
process.env.AI_MODEL = '';
process.env.GEMINI_API_KEY = '';

const { createApi } = await import('../server/api.js');
const db = createDatabase(':memory:');
const api = createApi({ db });
const adminId = 'admin-YWRtaW5AZXhhbXBsZS50ZXN0';
let token;

test('admin session is required for private agent and sync routes', async () => {
  const response = await call('POST', '/api/ai/chat', { message: 'Show all inventory' });
  assert.equal(response.status, 401);
  assert.match(response.body.error, /session/);
});

test('admin login issues a server-signed session', async () => {
  const response = await call('POST', '/api/admin/login', { email: 'admin@example.test', password: 'test-only-password' });
  assert.equal(response.status, 200);
  assert.ok(response.body.token);
  token = response.body.token;
  const health = await call('GET', '/api/health');
  assert.equal(health.body.database, 'connected');
  assert.equal(health.body.provider.credentialsConfigured, false);
  assert.doesNotMatch(JSON.stringify(health.body), /test-only-session-secret|test-only-password/);
});

test('admin snapshot validation rejects inconsistent inventory', async () => {
  const response = await call('POST', '/api/admin/snapshot', { inventory: [{ id: 'x', name: 'Test', category: 'Test', prepared: 1, sold: 2, rescued: 0, regularPrice: 10, status: 'Safe' }], orders: [] }, token);
  assert.equal(response.status, 400);
  assert.match(response.body.error, /cannot exceed/);
});

test('demo assistant answers from SQLite and labels its deterministic fallback', async () => {
  const response = await call('POST', '/api/ai/demo', { message: 'How many Idlis are remaining?' });
  assert.equal(response.status, 200);
  assert.equal(response.body.mode, 'rule_based');
  assert.match(response.body.reply, /20/);
  assert.match(response.body.reply, /Rule-based inventory assistant/);
});

test('admin approval revalidates stock and publishes only after confirmation', async () => {
  db.prepare('INSERT INTO suggestions (id,restaurant_id,admin_id,status,kind,proposal_json,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)')
    .run('suggestion-test', 'demo-restaurant', adminId, 'pending', 'combo', JSON.stringify({ items: [{ dish: 'Idli', quantityPerCombo: 2 }, { dish: 'Medu Vada', quantityPerCombo: 2 }], discountPercent: 20 }), new Date().toISOString(), new Date().toISOString());
  const response = await call('POST', '/api/ai/suggestions/suggestion-test/approve', {}, token);
  assert.equal(response.status, 200);
  assert.equal(response.body.status, 'approved');
  assert.equal(response.body.publishedOffer.status, 'Published');
  assert.equal(response.body.publishedOffer.publishedQty, 10);
  const offerCount = db.prepare("SELECT COUNT(*) AS count FROM offers WHERE suggestion_id='suggestion-test'").get().count;
  assert.equal(offerCount, 1);
});

test('approval rejects an offer that became unsafe after its preview', async () => {
  db.prepare('INSERT INTO suggestions (id,restaurant_id,admin_id,status,kind,proposal_json,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)')
    .run('suggestion-unsafe', 'demo-restaurant', adminId, 'pending', 'combo', JSON.stringify({ items: [{ dish: 'Idli', quantityPerCombo: 1 }, { dish: 'Medu Vada', quantityPerCombo: 1 }], discountPercent: 20 }), new Date().toISOString(), new Date().toISOString());
  db.prepare("UPDATE inventory SET status='Expired' WHERE restaurant_id='demo-restaurant' AND id='item-vada'").run();
  const response = await call('POST', '/api/ai/suggestions/suggestion-unsafe/approve', {}, token);
  assert.equal(response.status, 400);
  assert.match(response.body.error, /past its safe deadline/);
  assert.equal(db.prepare("SELECT status FROM suggestions WHERE id='suggestion-unsafe'").get().status, 'pending');
});

test('chat conversations and suggestions are scoped to the authenticated admin', async () => {
  const response = await call('POST', '/api/ai/chat', { message: 'How many Idlis are remaining?', conversationId: 'private-test' }, token);
  assert.equal(response.status, 200);
  assert.equal(response.body.mode, 'rule_based');
  const conversation = db.prepare("SELECT admin_id FROM conversations WHERE id='private-test'").get();
  assert.equal(conversation.admin_id, adminId);
});

async function call(method, url, body = {}, authToken) {
  const raw = method === 'GET' ? '' : JSON.stringify(body);
  const req = { method, url, headers: authToken ? { authorization: `Bearer ${authToken}` } : {}, async *[Symbol.asyncIterator]() { if (raw) yield Buffer.from(raw); } };
  const response = { status: 200, headers: {}, setHeader(name, value) { this.headers[name] = value; }, writeHead(status) { this.status = status; }, end(value = '') { this.raw = value; } };
  await api.route(req, response);
  return { status: response.status, body: response.raw ? JSON.parse(response.raw) : {} };
}

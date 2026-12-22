import { randomUUID, timingSafeEqual, scryptSync } from 'node:crypto';
import { config } from './config.js';
import { createDatabase, resetRestaurantDemoData } from './db/database.js';
import { hasAdminConfig, signSession, verifySession } from './security.js';
import { runAgent } from './ai/agent.js';
import { configuredProvider } from './ai/providers.js';
import { createAgentTools } from './ai/tools.js';
import { ruleBasedResult } from './ai/agent.js';
import { beginSwiggyAuth, callSwiggyFoodTool, disconnectSwiggy, finishSwiggyAuth, swiggyStatus } from './mcp/swiggy.js';

const MAX_BODY = 512 * 1024;
const DISH_IMAGES = {
  'item-idli': 'https://images.unsplash.com/photo-1680359873197-c3eb21ec05c0?auto=format&fit=crop&w=900&q=80',
  'item-vada': 'https://commons.wikimedia.org/wiki/Special:FilePath/Medu_Vada_with_chutnies.jpg?width=900',
  'item-dosa': 'https://commons.wikimedia.org/wiki/Special:FilePath/Masala_Dosa_cooked_at_home.jpg?width=900',
  'item-uttapam': 'https://commons.wikimedia.org/wiki/Special:FilePath/Uttapam_1.jpg?width=900',
  'item-pbm': 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=80',
  'item-dal-makhani': 'https://commons.wikimedia.org/wiki/Special:FilePath/Dal-Makhani.jpg?width=900',
  'item-rajma': 'https://commons.wikimedia.org/wiki/Special:FilePath/Rajma_Chawal%2C_from_India.jpg?width=900',
  'item-chole': 'https://commons.wikimedia.org/wiki/Special:FilePath/Chole_Bhature-01.jpg?width=900',
  'item-aloo-gobi': 'https://commons.wikimedia.org/wiki/Special:FilePath/Aaloo_Gobhi.JPG?width=900',
  'item-mix-veg': 'https://commons.wikimedia.org/wiki/Special:FilePath/Mix_veg.jpg?width=900',
  'item-biryani': 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=900&q=80',
  'item-chilli-paneer': 'https://commons.wikimedia.org/wiki/Special:FilePath/Paneer_Chilli.jpg?width=900',
  'item-fried-rice': 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=900&q=80',
  'item-noodles': 'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=900&q=80',
  'item-momos': 'https://c.ndtvimg.com/2024-02/26sir6oo_momos-generic_625x300_16_February_24.jpg',
  'item-manchurian': 'https://commons.wikimedia.org/wiki/Special:FilePath/Veg_manchurian_recipe.jpg?width=900',
  'item-chilli-potato': 'https://commons.wikimedia.org/wiki/Special:FilePath/Chilli_Potato.jpg?width=900'
};
const dishImage = (id) => DISH_IMAGES[id] || '';

export function createApi({ db = createDatabase(config.databasePath) } = {}) {
  const route = async (req, res) => {
    applyHeaders(res);
    if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }
    const url = new URL(req.url, 'http://localhost');
    try {
      if (req.method === 'GET' && url.pathname === '/api/health') return json(res, 200, {
        status: 'ok', database: 'connected', provider: { name: config.provider, modelConfigured: Boolean(config.model), credentialsConfigured: Boolean(config.provider === 'gemini' ? config.geminiApiKey : config.openaiApiKey) },
        fallbackProviderConfigured: Boolean(config.fallbackProvider && (config.fallbackProvider === 'gemini' ? config.geminiApiKey : config.openaiApiKey)), adminAuthConfigured: hasAdminConfig()
      });
      if (req.method === 'POST' && url.pathname === '/api/admin/login') return await login(req, res);
      if (req.method === 'GET' && url.pathname === '/api/mcp/swiggy/callback') {
        const code = url.searchParams.get('code'); const state = url.searchParams.get('state');
        if (!code || !state) return json(res, 400, { error: 'Swiggy did not return an authorization code.' });
        const result = await finishSwiggyAuth({ code, state });
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'content-security-policy': "default-src 'none'; script-src 'unsafe-inline'" });
        res.end(`<title>Swiggy connected</title><p>Swiggy MCP connected. You can close this window.</p><script>window.opener?.postMessage('lnd-swiggy-connected',${JSON.stringify(result.origin)});window.close()</script>`); return;
      }
      if (req.method === 'GET' && url.pathname === '/api/mcp/swiggy/status') {
        const session = requireSession(req, res); if (!session) return;
        return json(res, 200, await swiggyStatus(session.adminId));
      }
      if (req.method === 'POST' && url.pathname === '/api/mcp/swiggy/connect') {
        const session = requireSession(req, res); if (!session) return;
        const origin = req.headers.origin || '';
        return json(res, 200, await beginSwiggyAuth({ adminId: session.adminId, origin }));
      }
      if (req.method === 'POST' && url.pathname === '/api/mcp/swiggy/disconnect') {
        const session = requireSession(req, res); if (!session) return;
        disconnectSwiggy(session.adminId); return json(res, 200, { connected: false });
      }
      if (req.method === 'POST' && url.pathname === '/api/mcp/swiggy/search') {
        const session = requireSession(req, res); if (!session) return;
        const body = await readBody(req);
        if (!['search_restaurants', 'search_menu'].includes(body.tool) || typeof body.query !== 'string' || !body.query.trim() || body.query.length > 120) return json(res, 400, { error: 'Choose a live search tool and enter a query under 120 characters.' });
        const result = await callSwiggyFoodTool(session.adminId, body.tool, { query: body.query.trim() });
        return json(res, 200, { result });
      }
      if (req.method === 'POST' && url.pathname === '/api/admin/snapshot') {
        const session = requireSession(req, res); if (!session) return;
        return await syncSnapshot(req, res, db, session);
      }
      if (req.method === 'POST' && url.pathname === '/api/admin/demo/reset') {
        const session = requireSession(req, res); if (!session) return;
        resetRestaurantDemoData(db, session.restaurantId);
        return json(res, 200, { reset: true, message: 'Demo inventory restored and demo orders, offers, and AI activity cleared.' });
      }
      if (req.method === 'GET' && url.pathname === '/api/marketplace/offers') {
        const items = db.prepare("SELECT offer_json FROM offers WHERE restaurant_id='demo-restaurant' AND status='published' ORDER BY published_at DESC LIMIT 100")
          .all().map((row) => parseJson(row.offer_json)).filter(Boolean);
        return json(res, 200, { items });
      }
      if (req.method === 'POST' && url.pathname === '/api/ai/demo') return await demoChat(req, res, db);
      if (req.method === 'GET' && url.pathname === '/api/admin/offers') {
        const session = requireSession(req, res); if (!session) return;
        const items = db.prepare('SELECT id,status,kind,offer_json,published_at FROM offers WHERE restaurant_id=? ORDER BY published_at DESC LIMIT 100').all(session.restaurantId).map((offer) => ({ ...offer, offer: parseJson(offer.offer_json) }));
        return json(res, 200, { items });
      }
      if (req.method === 'POST' && url.pathname === '/api/ai/chat') {
        const session = requireSession(req, res); if (!session) return;
        return await chat(req, res, db, session);
      }
      if (req.method === 'POST' && url.pathname === '/api/ai/conversations/new') {
        const session = requireSession(req, res); if (!session) return;
        const body = await readBody(req);
        const id = typeof body.conversationId === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(body.conversationId) ? body.conversationId : `conv-${randomUUID()}`;
        db.prepare('DELETE FROM conversations WHERE restaurant_id=? AND admin_id=? AND id=?').run(session.restaurantId, session.adminId, id);
        return json(res, 200, { conversationId: id });
      }
      if (req.method === 'GET' && url.pathname === '/api/ai/suggestions') {
        const session = requireSession(req, res); if (!session) return;
        const items = db.prepare('SELECT id,kind,status,proposal_json,created_at,updated_at FROM suggestions WHERE restaurant_id=? AND admin_id=? ORDER BY created_at DESC LIMIT 50').all(session.restaurantId, session.adminId).map((s) => ({ ...s, proposal: parseJson(s.proposal_json) }));
        return json(res, 200, { items });
      }
      if (req.method === 'GET' && url.pathname === '/api/ai/activity') {
        const session = requireSession(req, res); if (!session) return;
        const items = db.prepare('SELECT id,kind,provider,model,input_tokens,output_tokens,created_at,detail FROM ai_activity WHERE restaurant_id=? AND admin_id=? ORDER BY created_at DESC LIMIT 20').all(session.restaurantId, session.adminId);
        return json(res, 200, { items });
      }
      const suggestionMatch = url.pathname.match(/^\/api\/ai\/suggestions\/([a-zA-Z0-9_-]+)\/(approve|reject)$/);
      if (req.method === 'POST' && suggestionMatch) {
        const session = requireSession(req, res); if (!session) return;
        return await updateSuggestion(req, res, db, session, suggestionMatch[1], suggestionMatch[2]);
      }
      return json(res, 404, { error: 'Not found.' });
    } catch (error) {
      const status = error.status || 400;
      return json(res, status, { error: error.publicMessage || error.message || 'Request failed.' });
    }
  };
  return { route, db };
}

function applyHeaders(res) {
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  res.setHeader('x-content-type-options', 'nosniff');
  res.setHeader('referrer-policy', 'no-referrer');
}
function json(res, status, data) { res.writeHead(status); res.end(JSON.stringify(data)); }

async function readBody(req) {
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > MAX_BODY) { const error = new Error('Request is too large.'); error.status = 413; throw error; }
  }
  try { return raw ? JSON.parse(raw) : {}; }
  catch { const error = new Error('Request body must be valid JSON.'); error.status = 400; throw error; }
}

async function login(req, res) {
  if (!hasAdminConfig()) return json(res, 503, { error: 'Admin API authentication is not configured. Set ADMIN_EMAIL, ADMIN_PASSWORD, and SESSION_SECRET in .env.' });
  const body = await readBody(req);
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  if (!constantTimeEqual(email, config.adminEmail) || !constantTimeEqual(password, config.adminPassword)) return json(res, 401, { error: 'Invalid admin credentials.' });
  const adminId = `admin-${createHashId(email)}`;
  const expiresAt = Date.now() + 8 * 60 * 60 * 1000;
  const token = signSession({ adminId, expiresAt });
  return json(res, 200, { token, expiresAt, role: 'admin' });
}

function constantTimeEqual(a, b) {
  const aa = Buffer.from(String(a)); const bb = Buffer.from(String(b));
  const ah = scryptSync(aa, 'lnd-auth-compare', 32); const bh = scryptSync(bb, 'lnd-auth-compare', 32);
  return timingSafeEqual(ah, bh);
}
function createHashId(value) { return Buffer.from(value).toString('base64url').slice(0, 30); }
function requireSession(req, res) {
  const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
  const session = verifySession(token);
  if (!session) { json(res, 401, { error: 'Admin session is missing or expired. Sign in again.' }); return null; }
  return session;
}

async function syncSnapshot(req, res, db, session) {
  const body = await readBody(req);
  if (!Array.isArray(body.inventory) || body.inventory.length > 500 || !Array.isArray(body.orders) || body.orders.length > 5000) return json(res, 400, { error: 'Inventory or order snapshot is invalid.' });
  const inventory = body.inventory.map(validateItem);
  const orders = body.orders.map(validateOrder);
  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare('DELETE FROM inventory WHERE restaurant_id=?').run(session.restaurantId);
    const insertItem = db.prepare(`INSERT INTO inventory (restaurant_id,id,name,category,prepared,sold,rescued,regular_price,status,weight_kg_per_unit,safe_deadline,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`);
    for (const item of inventory) insertItem.run(session.restaurantId, item.id, item.name, item.category, item.prepared, item.sold, item.rescued, item.price, item.status, item.weight, item.deadline, new Date().toISOString());
    db.prepare('DELETE FROM orders WHERE restaurant_id=?').run(session.restaurantId);
    const insertOrder = db.prepare('INSERT INTO orders (restaurant_id,id,status,total,payment_status,created_at,payload_json) VALUES (?,?,?,?,?,?,?)');
    for (const order of orders) insertOrder.run(session.restaurantId, order.id, order.status, order.total, order.paymentStatus, order.createdAt, '{}');
    db.exec('COMMIT');
  } catch (error) { db.exec('ROLLBACK'); throw error; }
  return json(res, 200, { synced: true, inventoryCount: inventory.length, orderCount: orders.length, source: 'sqlite' });
}

function validateItem(value) {
  if (!value || typeof value !== 'object') throw new Error('Invalid inventory item.');
  const id = text(value.id, 'item id', 100); const name = text(value.name, 'dish name', 100); const category = text(value.category, 'category', 80);
  const prepared = integer(value.prepared, 'prepared', 0, 100000); const sold = integer(value.sold, 'sold', 0, 100000); const rescued = integer(value.rescued ?? 0, 'rescued', 0, 100000);
  const price = number(value.regularPrice, 'regular price', 0, 1000000); const weight = number(value.weightKgPerUnit ?? 0, 'weight', 0, 1000);
  if (sold + rescued > prepared) throw new Error(`${name}: sold plus rescued quantity cannot exceed prepared quantity.`);
  const status = text(value.status || 'Safe', 'status', 40);
  const deadline = value.safeDeadline ? new Date(value.safeDeadline).toISOString() : null;
  return { id, name, category, prepared, sold, rescued, price, weight, status, deadline };
}
function validateOrder(value) {
  if (!value || typeof value !== 'object') throw new Error('Invalid order.');
  const date = value.createdAtIso || value.created_at || (typeof value.createdAt === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value.createdAt) ? value.createdAt : new Date().toISOString());
  return { id: text(value.id, 'order id', 100), status: text(value.status || 'Order Placed', 'order status', 80), total: number(value.total, 'order total', 0, 10000000), paymentStatus: text(value.paymentStatus || 'Unknown', 'payment status', 80), createdAt: new Date(date).toISOString() };
}
function text(value, label, max) { if (typeof value !== 'string' || !value.trim() || value.length > max) throw new Error(`Invalid ${label}.`); return value.trim(); }
function integer(value, label, min, max) { if (!Number.isInteger(Number(value)) || Number(value) < min || Number(value) > max) throw new Error(`Invalid ${label}.`); return Number(value); }
function number(value, label, min, max) { if (!Number.isFinite(Number(value)) || Number(value) < min || Number(value) > max) throw new Error(`Invalid ${label}.`); return Number(value); }

async function chat(req, res, db, session) {
  const body = await readBody(req);
  if (typeof body.message !== 'string' || !body.message.trim() || body.message.length > 2000) return json(res, 400, { error: 'Message must contain 1 to 2000 characters.' });
  const conversationId = typeof body.conversationId === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(body.conversationId) ? body.conversationId : `conv-${randomUUID()}`;
  const result = await runAgent({ db, restaurantId: session.restaurantId, adminId: session.adminId, message: body.message.trim(), conversationId });
  return json(res, 200, { ...result, capability: result.mode, providerStatus: configuredProvider(config.provider) });
}

async function updateSuggestion(req, res, db, session, id, action) {
  const body = await readBody(req);
  let editedProposal;
  if (body.proposal !== undefined) {
    if (!body.proposal || typeof body.proposal !== 'object' || Array.isArray(body.proposal)) return json(res, 400, { error: 'Invalid proposal edit.' });
    editedProposal = JSON.stringify(body.proposal);
    if (editedProposal.length > 10000) return json(res, 400, { error: 'Proposal edit is too large.' });
  }
  const suggestion = db.prepare('SELECT id,kind,proposal_json,status FROM suggestions WHERE id=? AND restaurant_id=? AND admin_id=?').get(id, session.restaurantId, session.adminId);
  if (!suggestion || suggestion.status !== 'pending') return json(res, 404, { error: 'Pending suggestion was not found.' });
  if (action === 'reject') {
    db.prepare("UPDATE suggestions SET status='rejected',updated_at=? WHERE id=?").run(new Date().toISOString(), id);
    return json(res, 200, { id, status: 'rejected', message: 'Suggestion rejected.' });
  }
  const proposal = editedProposal ? JSON.parse(editedProposal) : parseJson(suggestion.proposal_json);
  const published = publishSuggestion(db, session, suggestion, proposal);
  db.prepare("UPDATE suggestions SET status='approved',proposal_json=?,updated_at=? WHERE id=?")
    .run(JSON.stringify(proposal), new Date().toISOString(), id);
  db.prepare('INSERT INTO offers (id,restaurant_id,suggestion_id,status,kind,offer_json,published_at) VALUES (?,?,?,?,?,?,?)')
    .run(published.id, session.restaurantId, id, 'published', suggestion.kind, JSON.stringify(published), new Date().toISOString());
  return json(res, 200, { id, status: 'approved', publishedOffer: published, message: 'Admin approval succeeded and the offer is published.' });
}

function publishSuggestion(db, session, suggestion, proposal) {
  const tools = createAgentTools(db, { restaurantId: session.restaurantId, adminId: session.adminId });
  const now = Date.now();
  if (suggestion.kind === 'combo') {
    const rawItems = Array.isArray(proposal.items) ? proposal.items : [];
    const items = rawItems.map((item) => ({ dish_name: item.dish || item.dishName || item.name, quantity_per_combo: item.quantityPerCombo ?? item.quantity_per_combo }));
    const preview = tools.handlers.preview_combo_offer({ items, discount_percent: proposal.discountPercent ?? proposal.discount_percent, expires_in_minutes: proposal.expiresInMinutes ?? 90 });
    return {
      id: `ai-offer-${randomUUID()}`, title: preview.items.map((item) => `${item.quantityPerCombo} ${item.dish}`).join(' + '),
      subtitle: 'Admin-approved rescue combo', category: 'AI Recommended', restaurantName: 'Last Night Discount Partner Kitchen',
      ingredients: preview.items.map((item) => ({ itemId: item.dishId, qty: item.quantityPerCombo })),
      originalPrice: preview.originalPrice, discountedPrice: preview.discountedPrice, discountPct: preview.discountPercent,
      publishedQty: preview.maxQuantity, deadline: preview.expiry, status: 'Published',
      isVeg: true, image: comboImage(preview.items), gradient: 'from-emerald-950 via-zinc-900 to-orange-950', maxQty: preview.maxQuantity,
      expectedRevenue: preview.estimatedRevenueAtFullSellThrough, sourceSuggestionId: suggestion.id
    };
  }
  if (suggestion.kind === 'discount') {
    const calculated = tools.handlers.generate_discount_offer({ dish_name: proposal.dishName || proposal.dish_name || proposal.dish, discount_percent: proposal.discountPercent ?? proposal.discount_percent });
    const dish = tools.inventory().find((item) => item.name === calculated.dish);
    const deadline = dish?.safeDeadline || new Date(now + 90 * 60000).toISOString();
    return {
      id: `ai-offer-${randomUUID()}`, title: calculated.dish, subtitle: 'Admin-approved individual rescue deal', category: dish.category,
      restaurantName: 'Last Night Discount Partner Kitchen', ingredients: [{ itemId: dish.id, qty: 1 }],
      originalPrice: calculated.originalPrice, discountedPrice: calculated.discountedPrice, discountPct: calculated.discountPercent,
      publishedQty: calculated.availableQuantity, deadline, status: 'Published', isVeg: true, image: dishImage(dish.id),
      gradient: 'from-orange-950 via-zinc-900 to-emerald-950', maxQty: calculated.availableQuantity,
      expectedRevenue: calculated.estimatedRevenueAtFullSellThrough, sourceSuggestionId: suggestion.id
    };
  }
  throw new Error('Unsupported suggestion type.');
}

function comboImage(items) {
  const ids = items.map((item) => item.dishId);
  if (ids.includes('item-idli') && ids.includes('item-vada')) return 'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=900&q=80';
  return dishImage(ids[0]);
}

async function demoChat(req, res, db) {
  const body = await readBody(req);
  if (typeof body.message !== 'string' || !body.message.trim() || body.message.length > 2000) return json(res, 400, { error: 'Message must contain 1 to 2000 characters.' });
  const tools = createAgentTools(db, { restaurantId: 'demo-restaurant', adminId: 'read-only-demo' });
  tools.handlers.save_ai_suggestion = () => { throw new Error('Sign in as an admin to save suggestions.'); };
  return json(res, 200, { ...ruleBasedResult(body.message.trim(), tools), mode: 'rule_based', provider: null, model: null, conversationId: `demo-${randomUUID()}` });
}
function parseJson(value) { try { return JSON.parse(value); } catch { return null; } }

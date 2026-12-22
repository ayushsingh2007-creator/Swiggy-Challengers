import { createHash, randomBytes, randomUUID } from 'node:crypto';

const BASE = 'https://mcp.swiggy.com';
const pending = new Map();
const sessions = new Map();
const pendingTtlMs = 10 * 60 * 1000;

export async function beginSwiggyAuth({ adminId, origin }) {
  const appOrigin = new URL(origin);
  if (!['localhost', '127.0.0.1'].includes(appOrigin.hostname)) {
    throw new Error('Swiggy OAuth is currently enabled for localhost development only.');
  }
  const redirectUri = new URL('/api/mcp/swiggy/callback', appOrigin).toString();
  const registration = await oauthRequest('/auth/register', {
    redirect_uris: [redirectUri],
    client_name: 'Last Night Discount',
    grant_types: ['authorization_code', 'refresh_token'],
    response_types: ['code'],
    token_endpoint_auth_method: 'none'
  });
  if (!registration.client_id) throw new Error('Swiggy OAuth client registration did not return a client ID.');
  const verifier = randomBytes(32).toString('base64url');
  const challenge = createHash('sha256').update(verifier).digest('base64url');
  const state = randomBytes(32).toString('base64url');
  pending.set(state, { adminId, origin: appOrigin.origin, redirectUri, clientId: registration.client_id, verifier, expiresAt: Date.now() + pendingTtlMs });
  const authorize = new URL('/auth/authorize', BASE);
  authorize.search = new URLSearchParams({ response_type: 'code', client_id: registration.client_id, redirect_uri: redirectUri, code_challenge: challenge, code_challenge_method: 'S256', state, scope: 'mcp:tools' }).toString();
  return { authorizationUrl: authorize.toString() };
}

export async function finishSwiggyAuth({ code, state }) {
  const auth = pending.get(state);
  pending.delete(state);
  if (!auth || auth.expiresAt < Date.now()) throw new Error('Swiggy sign-in expired. Start the connection again.');
  const token = await oauthRequest('/auth/token', { grant_type: 'authorization_code', code, code_verifier: auth.verifier, redirect_uri: auth.redirectUri });
  if (!token.access_token) throw new Error('Swiggy authorization did not return an access token.');
  sessions.set(auth.adminId, { ...token, expiresAt: Date.now() + Number(token.expires_in || 432000) * 1000 });
  return { adminId: auth.adminId, origin: auth.origin };
}

export function disconnectSwiggy(adminId) { sessions.delete(adminId); }

export async function swiggyStatus(adminId) {
  const session = sessions.get(adminId);
  if (!session) return { connected: false, tools: [], message: 'Connect your Swiggy account to discover live Food MCP tools.' };
  try {
    await refreshIfNeeded(session);
    await initializeSwiggyFood(adminId);
    const response = await mcpRequest(session.access_token, 'tools/list', {});
    const tools = Array.isArray(response.tools) ? response.tools.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })) : [];
    return { connected: true, server: 'Swiggy Food MCP', tools, expiresAt: new Date(session.expiresAt).toISOString() };
  } catch (error) {
    if (error.status === 401 || error.rpcCode === -32001) sessions.delete(adminId);
    return { connected: false, tools: [], message: error.message || 'Could not reach Swiggy MCP.' };
  }
}

export async function callSwiggyFoodTool(adminId, name, args) {
  const session = sessions.get(adminId);
  if (!session) throw new Error('Connect Swiggy MCP first.');
  const status = await swiggyStatus(adminId);
  const tool = status.tools.find((item) => item.name === name);
  if (!status.connected || !tool) throw new Error('That Swiggy MCP tool is not available for this account.');
  const result = await mcpRequest(session.access_token, 'tools/call', { name, arguments: args });
  return result;
}

async function refreshIfNeeded(session) {
  if (session.expiresAt > Date.now() + 60_000) return;
  if (!session.refresh_token) throw new Error('Swiggy session expired. Reconnect your account.');
  const token = await oauthRequest('/auth/token', { grant_type: 'refresh_token', refresh_token: session.refresh_token });
  Object.assign(session, token, { expiresAt: Date.now() + Number(token.expires_in || 432000) * 1000 });
}

async function oauthRequest(path, body) {
  const response = await fetch(`${BASE}${path}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(20_000) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error_description || data.error || `Swiggy OAuth returned HTTP ${response.status}.`);
  return data;
}

async function mcpRequest(token, method, params) {
  const isNotification = method.startsWith('notifications/');
  const response = await fetch(`${BASE}/food`, {
    method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json', accept: 'application/json, text/event-stream', 'mcp-protocol-version': '2025-03-26' },
    body: JSON.stringify({ jsonrpc: '2.0', ...(isNotification ? {} : { id: randomUUID() }), method, params }), signal: AbortSignal.timeout(20_000)
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) { const error = new Error(`Swiggy MCP returned HTTP ${response.status}.`); error.status = response.status; throw error; }
  if (payload.error) { const error = new Error(`Swiggy MCP ${method}: ${payload.error.message || 'request failed.'}`); error.rpcCode = payload.error.code; throw error; }
  if (method === 'initialize') return payload.result;
  return payload.result || {};
}

export async function initializeSwiggyFood(adminId) {
  const session = sessions.get(adminId);
  if (!session) throw new Error('Connect Swiggy MCP first.');
  await refreshIfNeeded(session);
  await mcpRequest(session.access_token, 'initialize', { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'last-night-discount', version: '1.0.0' } });
  await mcpRequest(session.access_token, 'notifications/initialized', {});
}

export function pendingSwiggyAuthCount() { return pending.size; }

import test from 'node:test';
import assert from 'node:assert/strict';
import { createDatabase } from '../server/db/database.js';

process.env.AI_PROVIDER = 'gemini';
process.env.AI_MODEL = 'test-model';
process.env.GEMINI_API_KEY = 'test-key-never-return-this';
process.env.SESSION_SECRET = 'provider-test-secret';
const { config } = await import('../server/config.js');
const { runAgent } = await import('../server/ai/agent.js');

test('provider failure retries then returns a labelled rule-based answer without exposing its API key', async () => {
  const db = createDatabase(':memory:');
  const oldFetch = globalThis.fetch;
  const oldRetries = config.maxRetries;
  config.maxRetries = 0;
  globalThis.fetch = async () => new Response(JSON.stringify({ error: { message: 'secret provider detail' } }), { status: 429, headers: { 'content-type': 'application/json' } });
  try {
    const response = await runAgent({ db, restaurantId: 'demo-restaurant', adminId: 'test-admin', message: 'How many Idlis are remaining?', conversationId: 'provider-fail' });
    assert.equal(response.mode, 'rule_based_fallback');
    assert.match(response.reply, /Rule-based inventory assistant/);
    assert.match(response.reply, /Idli/);
    assert.match(response.reply, /"remaining": 20/);
    assert.doesNotMatch(JSON.stringify(response), /test-key-never-return-this|secret provider detail/);
  } finally {
    globalThis.fetch = oldFetch;
    config.maxRetries = oldRetries;
    db.close();
  }
});

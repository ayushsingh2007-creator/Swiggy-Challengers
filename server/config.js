import fs from 'node:fs';
import path from 'node:path';

function loadEnvFile() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match || process.env[match[1]] !== undefined) continue;
    const value = match[2].replace(/^(['"])(.*)\1$/, '$2');
    process.env[match[1]] = value;
  }
}

loadEnvFile();

const provider = (process.env.AI_PROVIDER || 'gemini').toLowerCase();
if (!['gemini', 'openai'].includes(provider)) throw new Error('AI_PROVIDER must be gemini or openai');

export const config = {
  port: Number(process.env.PORT || 3001),
  provider,
  model: process.env.AI_MODEL?.trim() || '',
  fallbackProvider: (process.env.AI_FALLBACK_PROVIDER || '').trim().toLowerCase(),
  fallbackModel: (process.env.AI_FALLBACK_MODEL || '').trim(),
  temperature: Math.min(1, Math.max(0, Number(process.env.AI_TEMPERATURE || 0.2))),
  maxOutputTokens: Math.min(8192, Math.max(256, Number(process.env.AI_MAX_OUTPUT_TOKENS || 1600))),
  maxRetries: Math.min(5, Math.max(0, Number(process.env.AI_MAX_RETRIES || 3))),
  timeoutMs: Math.min(60000, Math.max(1000, Number(process.env.AI_TIMEOUT_MS || 25000))),
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  openaiApiKey: process.env.OPENAI_API_KEY || '',
  adminEmail: (process.env.ADMIN_EMAIL || '').trim().toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || '',
  sessionSecret: process.env.SESSION_SECRET || '',
  databasePath: path.resolve(process.cwd(), process.env.DATABASE_PATH || '.data/last-night-discount.sqlite')
};

export function providerConfig(providerName = config.provider) {
  if (providerName === 'gemini') return { apiKey: config.geminiApiKey, model: providerName === config.provider ? config.model : config.fallbackModel };
  if (providerName === 'openai') return { apiKey: config.openaiApiKey, model: providerName === config.provider ? config.model : config.fallbackModel };
  return { apiKey: '', model: '' };
}

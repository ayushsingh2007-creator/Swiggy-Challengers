import { config, providerConfig } from '../config.js';

const retryable = new Set([408, 409, 425, 429, 500, 502, 503, 504]);

async function requestWithRetry(url, init, provider) {
  let lastError;
  for (let attempt = 0; attempt <= config.maxRetries; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), config.timeoutMs);
    try {
      const response = await fetch(url, { ...init, signal: controller.signal });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const status = response.status;
        const safeMessage = status === 429 ? 'Provider rate limit reached.' : status === 401 || status === 403 ? 'Provider credentials were rejected.' : `Provider returned HTTP ${status}.`;
        const error = new Error(safeMessage);
        error.status = status;
        error.retryable = retryable.has(status);
        throw error;
      }
      return data;
    } catch (error) {
      lastError = error.name === 'AbortError' ? new Error('AI provider request timed out.') : error;
      if (error.name === 'AbortError') lastError.retryable = true;
      if (error instanceof TypeError) lastError.retryable = true;
      if (!lastError.retryable || attempt >= config.maxRetries) break;
      await new Promise((resolve) => setTimeout(resolve, Math.min(250 * (2 ** attempt), 2000)));
    } finally {
      clearTimeout(timeout);
    }
  }
  lastError.provider = provider;
  throw lastError;
}

export function configuredProvider(providerName = config.provider) {
  const { apiKey, model } = providerConfig(providerName);
  return { provider: providerName, model, ready: Boolean(apiKey && model) };
}

export async function callGemini({ model, apiKey, messages, tools }) {
  const contents = messages.map((item) => ({ role: item.role === 'assistant' ? 'model' : 'user', parts: item.parts || [{ text: item.content }] }));
  const declaration = tools.map((tool) => ({ name: tool.name, description: tool.description, parameters: tool.parameters }));
  const request = {
    contents,
    systemInstruction: { parts: [{ text: 'You are Last Night Discount Restaurant Intelligence Agent. Use tools for factual inventory, sales, orders, prices, and waste calculations. Never invent facts or do financial arithmetic yourself. Separate recorded facts from estimates. Never claim an offer was published. Explain missing history or food costs.' }] },
    tools: [{ functionDeclarations: declaration }],
    generationConfig: { temperature: config.temperature, maxOutputTokens: config.maxOutputTokens }
  };
  const data = await requestWithRetry(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey }, body: JSON.stringify(request)
  }, 'gemini');
  const parts = data.candidates?.[0]?.content?.parts || [];
  return { text: parts.filter((p) => p.text).map((p) => p.text).join('\n'), calls: parts.filter((p) => p.functionCall).map((p) => ({ name: p.functionCall.name, arguments: p.functionCall.args || {} })), usage: data.usageMetadata || null, rawParts: parts };
}

export async function callOpenAI({ model, apiKey, messages, tools, input = null }) {
  const requestInput = input || messages.map((message) => ({ role: message.role, content: message.content }));
  const request = {
    model,
    instructions: 'You are Last Night Discount Restaurant Intelligence Agent. Use tools for factual inventory, sales, orders, prices, and waste calculations. Never invent facts or do financial arithmetic yourself. Separate recorded facts from estimates. Never claim an offer was published. Explain missing history or food costs.',
    input: requestInput,
    tools: tools.map((tool) => ({ type: 'function', name: tool.name, description: tool.description, parameters: tool.parameters, strict: false })),
    temperature: config.temperature,
    max_output_tokens: config.maxOutputTokens
  };
  const data = await requestWithRetry('https://api.openai.com/v1/responses', {
    method: 'POST', headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' }, body: JSON.stringify(request)
  }, 'openai');
  const output = data.output || [];
  const calls = output.filter((item) => item.type === 'function_call').map((item) => {
    let args = {};
    try { args = JSON.parse(item.arguments || '{}'); } catch { throw new Error('The AI returned invalid tool arguments.'); }
    return { name: item.name, arguments: args, callId: item.call_id };
  });
  return { text: output.filter((item) => item.type === 'message').flatMap((item) => item.content || []).filter((part) => part.type === 'output_text').map((part) => part.text).join('\n'), calls, usage: data.usage || null, output, responseId: data.id };
}

export async function callProvider(providerName, { messages, tools, openAIInput }) {
  const { apiKey, model } = providerConfig(providerName);
  if (!apiKey || !model) throw new Error(`${providerName} provider is not configured. Add its server-side API key and AI_MODEL to .env.`);
  if (providerName === 'gemini') return callGemini({ model, apiKey, messages, tools });
  if (providerName === 'openai') return callOpenAI({ model, apiKey, messages, tools, input: openAIInput });
  throw new Error('Unsupported AI provider.');
}

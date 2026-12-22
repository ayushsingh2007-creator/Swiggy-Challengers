import { config, providerConfig } from '../config.js';
import { callProvider } from './providers.js';
import { createAgentTools, toolDefinitions } from './tools.js';

function makeFallbackResult(message, tools, { allowSuggestionWrites = false } = {}) {
  const q = message.toLowerCase();
  const toolResults = [];
  const invoke = (name, args = {}) => {
    try {
      const result = tools.handlers[name](args);
      toolResults.push({ name, result });
      return result;
    } catch (error) {
      const result = { error: error.message || 'This request could not be calculated from current data.' };
      toolResults.push({ name, result });
      return result;
    }
  };
  const knownDishes = tools.handlers.get_inventory().items.map((item) => item.name);
  const mentionedDish = knownDishes.sort((a, b) => b.length - a.length).find((dish) => {
    const escaped = dish.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}s?\\b`, 'i').test(q);
  });
  let results;
  if (/combo|pair|combination/.test(q)) {
    let names = knownDishes.filter((dish) => q.includes(dish.toLowerCase()));
    if (names.length < 2 && /south indian/.test(q)) names = ['idli', 'medu vada'];
    if (names.length < 2 && /noodle/.test(q)) names = ['veg hakka noodles', 'veg manchurian'];
    if (names.length < 2) names = ['idli', 'medu vada'];
    const pct = Number(message.match(/(\d{1,2})\s*%?/)?.[1] || 20);
    results = [invoke('preview_combo_offer', { items: names.slice(0, 3).map((dish_name) => ({ dish_name, quantity_per_combo: 1 })), discount_percent: Math.min(60, Math.max(5, pct)), expires_in_minutes: 90 })];
  } else if (/compare/.test(q) && /discount|price/.test(q)) {
    const name = mentionedDish || message.match(/\b(idli|medu vada|masala dosa|veg hakka noodles|noodles|veg manchurian|manchurian|biryani|paneer butter masala|rajma chawal|chole bhature|uttapam)\b/i)?.[0];
    results = name ? [10, 20, 30].map((percent) => invoke('generate_discount_offer', { dish_name: name, discount_percent: percent })) : [invoke('get_inventory')];
  } else if (/discount|offer|price/.test(q)) {
    const name = mentionedDish || message.match(/\b(idli|medu vada|vada|masala dosa|noodles|veg hakka noodles|biryani|paneer butter masala|rajma chawal|chole bhature|uttapam|momos|spring rolls?)\b/i)?.[0];
    const pct = Number(message.match(/(\d{1,2})\s*%?/)?.[1] || 20);
    if (name) results = [invoke('generate_discount_offer', { dish_name: name, discount_percent: Math.min(60, Math.max(5, pct)) })];
    else {
      const candidates = invoke('analyse_unsold_inventory');
      const selected = (candidates.items || []).filter((item) => item.remaining > 0).slice(0, 3);
      results = selected.length
        ? selected.map((item) => invoke('generate_discount_offer', { dish_name: item.name, discount_percent: Math.min(60, Math.max(5, pct)) }))
        : [invoke('get_inventory')];
    }
  } else if (mentionedDish && /(how many|remaining|left|stock|quantity)/.test(q)) {
    results = [invoke('get_dish_inventory', { dish_name: mentionedDish })];
  } else if (/revenue|sales today|today.s sales/.test(q)) results = [invoke('get_today_sales')];
  else if (/waste|unsold|risk|remain|left in|remaining dishes/.test(q)) results = [invoke('analyse_unsold_inventory'), invoke('estimate_potential_food_waste')];
  else if (/order/.test(q)) results = [invoke('get_active_orders')];
  else results = [invoke('get_inventory')];

  const wantsReviewableOffer = allowSuggestionWrites && /\b(create|generate|prepare|save|propose|suggest|recommend)\b/.test(q);
  if (wantsReviewableOffer) {
    const combo = results.find((result) => result?.kind === 'combo' && !result.error);
    const discounts = results.filter((result) => result?.kind === 'discount' && !result.error);
    if (combo) {
      invoke('save_ai_suggestion', {
        kind: 'combo',
        proposal: { items: combo.items.map((item) => ({ dish: item.dish, quantityPerCombo: item.quantityPerCombo })), discountPercent: combo.discountPercent, expiresInMinutes: 90 }
      });
    }
    for (const discount of discounts) {
      invoke('save_ai_suggestion', { kind: 'discount', proposal: { dishName: discount.dish, discountPercent: discount.discountPercent } });
    }
  }
  const errors = results.filter((result) => result?.error).map((result) => result.error);
  const dish = results.find((result) => result?.found && result.item)?.item;
  const offer = results.find((result) => result?.kind === 'discount' || result?.kind === 'combo');
  const sales = results.find((result) => result?.source === 'recorded_orders');
  const exposure = results.find((result) => result?.label?.includes('Maximum remaining-stock exposure'));
  const risk = results.find((result) => Array.isArray(result?.items) && result?.basis);
  const orders = results.find((result) => Array.isArray(result?.items) && !result?.basis);
  const inventory = results.find((result) => result?.totalItems !== undefined);

  let answer;
  if (errors.length) answer = `I couldn't complete that request: ${errors.join(' ')}`;
  else if (dish) answer = `${dish.name}: ${dish.remaining} remaining out of ${dish.prepared} prepared; ${dish.sold} sold and ${dish.rescued} rescued. Status: ${dish.status}.`;
  else if (offer?.kind === 'combo') answer = `Safe combo preview: ${offer.items.map((item) => `${item.quantityPerCombo} × ${item.dish}`).join(' + ')}. Up to ${offer.maxQuantity} combos can be made at ₹${offer.discountedPrice} each (${offer.discountPercent}% off; original ₹${offer.originalPrice}). This is a preview and needs admin approval before publishing.`;
  else if (offer?.kind === 'discount') answer = `${offer.dish} has ${offer.availableQuantity} available. At ${offer.discountPercent}% off, the price is ₹${offer.discountedPrice} (was ₹${offer.originalPrice}); estimated revenue is ₹${offer.estimatedRevenueAtFullSellThrough} if all available portions sell. Food cost is missing, so profitability cannot be confirmed. This offer needs admin approval.`;
  else if (sales) answer = `Today's recorded demo orders: ${sales.orderCount} order(s), ₹${sales.recordedOrderValue} order value. Payments are simulated, so this is not settled revenue.`;
  else if (exposure) {
    const atRisk = risk?.items?.slice(0, 5).map((item) => `${item.name}: ${item.remaining} left (${item.risk} risk)`) || [];
    answer = `Current safe inventory represents up to ${exposure.maximumExposureKg} kg of remaining-stock exposure, not predicted or actual waste.${atRisk.length ? `\n\nNeeds attention: ${atRisk.join('; ')}.` : ''}\n\nThere is no historical sales velocity or closing-time schedule, so this is a current stock signal only.`;
  } else if (risk) answer = risk.items.length ? `Dishes with safe stock remaining:\n${risk.items.slice(0, 8).map((item) => `• ${item.name}: ${item.remaining} left · ${item.risk} risk`).join('\n')}\n\nRisk is based on current stock flags and safe deadlines; historical demand data is unavailable.` : 'No safe dishes with remaining stock were found in the current inventory.';
  else if (orders) answer = orders.items.length ? `Active demo orders:\n${orders.items.slice(0, 8).map((item) => `• ${item.id}: ${item.status} · ₹${item.total}`).join('\n')}` : 'There are no active demo orders in the database.';
  else if (inventory) answer = `I checked the live demo inventory: ${inventory.totalItems} dishes are recorded. Ask for a dish’s remaining stock, at-risk inventory, today’s recorded orders, or a safe discount/combo preview.`;
  else answer = 'I could not find a matching result in the current demo data.';

  const savedCount = toolResults.filter((result) => result.name === 'save_ai_suggestion' && result.result?.saved).length;
  const saveErrors = toolResults.filter((result) => result.name === 'save_ai_suggestion' && result.result?.error);
  if (savedCount) answer += `\n\n${savedCount} proposal${savedCount === 1 ? '' : 's'} added to the admin approval queue. Nothing is live until an admin approves it.`;
  if (saveErrors.length) answer += `\n\nApproval queue update failed: ${saveErrors.map((item) => item.result.error).join(' ')}`;
  return { reply: `Rule-based inventory assistant (no external AI provider configured).\n\n${answer}\n\nAdd a server-side provider key to .env to enable natural-language Gemini/OpenAI responses.`, toolResults };
}

function safeToolCall(name, args, handlers) {
  const handler = handlers[name];
  if (!handler) throw new Error(`Unsupported tool request: ${String(name).slice(0, 80)}`);
  if (!args || typeof args !== 'object' || Array.isArray(args)) throw new Error('Invalid tool input.');
  return handler(args);
}

export async function runAgent({ db, restaurantId, adminId, message, conversationId }) {
  const tools = createAgentTools(db, { restaurantId, adminId });
  const messages = readConversation(db, restaurantId, adminId, conversationId);
  messages.push({ role: 'user', content: message });
  if (messages.length > 20) messages.splice(0, messages.length - 20);

  const primary = config.provider;
  let selectedProvider = primary;
  let { apiKey, model } = providerConfig(selectedProvider);
  const fallback = config.fallbackProvider;
  if ((!apiKey || !model) && ['gemini', 'openai'].includes(fallback) && fallback !== primary) {
    const fallbackConfig = providerConfig(fallback);
    if (fallbackConfig.apiKey && fallbackConfig.model) {
      selectedProvider = fallback;
      apiKey = fallbackConfig.apiKey;
      model = fallbackConfig.model;
    }
  }
  if (!apiKey || !model) {
    const fallbackResult = makeFallbackResult(message, tools, { allowSuggestionWrites: true });
    messages.push({ role: 'assistant', content: fallbackResult.reply });
    saveConversation(db, restaurantId, adminId, conversationId, messages);
    recordActivity(db, restaurantId, adminId, 'rule_based', 'rule-based', 'local-deterministic', null, null, 'Provider credentials or model are not configured.');
    return { conversationId, ...fallbackResult, mode: 'rule_based', provider: null, model: null };
  }

  let response;
  let toolResults = [];
  try {
    response = await runProviderLoop(selectedProvider, messages, tools);
  } catch (error) {
    const fallbackSettings = ['gemini', 'openai'].includes(fallback) && fallback !== selectedProvider ? providerConfig(fallback) : null;
    if (fallbackSettings?.apiKey && fallbackSettings.model) {
      try {
        selectedProvider = fallback;
        response = await runProviderLoop(selectedProvider, messages, tools);
      } catch (fallbackError) {
        const fallbackResult = makeFallbackResult(message, tools, { allowSuggestionWrites: true });
        const reply = `Both configured AI providers failed. ${fallbackError.message || error.message || 'Provider request failed.'}\n\n${fallbackResult.reply}`;
        messages.push({ role: 'assistant', content: reply });
        saveConversation(db, restaurantId, adminId, conversationId, messages);
        recordActivity(db, restaurantId, adminId, 'provider_error', primary, model || '', null, null, 'Primary and fallback provider requests failed.');
        return { conversationId, reply, mode: 'rule_based_fallback', provider: primary, model: model || null, toolResults: fallbackResult.toolResults };
      }
    } else {
      const fallbackResult = makeFallbackResult(message, tools, { allowSuggestionWrites: true });
      const reply = `${error.message || 'AI provider request failed.'}\n\n${fallbackResult.reply}`;
      messages.push({ role: 'assistant', content: reply });
      saveConversation(db, restaurantId, adminId, conversationId, messages);
      recordActivity(db, restaurantId, adminId, 'provider_error', primary, model || '', null, null, error.message || 'Provider error');
      return { conversationId, reply, mode: 'rule_based_fallback', provider: primary, model: model || null, toolResults: fallbackResult.toolResults };
    }
  }
  toolResults = response.toolResults || [];
  const reply = response.text?.trim() || 'The provider returned no text. Please try again.';
  messages.push({ role: 'assistant', content: reply });
  saveConversation(db, restaurantId, adminId, conversationId, messages);
  const usage = response.usage;
  recordActivity(db, restaurantId, adminId, 'chat', selectedProvider, providerConfig(selectedProvider).model, usage?.promptTokenCount ?? usage?.input_tokens ?? null, usage?.candidatesTokenCount ?? usage?.output_tokens ?? null, `tools=${toolResults.length}`);
  return { conversationId, reply, mode: 'provider', provider: selectedProvider, model: providerConfig(selectedProvider).model, usage: usage || null, toolResults };
}

async function runProviderLoop(provider, initialMessages, tools) {
  const messages = [...initialMessages];
  let openAIInput = messages.map((item) => ({ role: item.role, content: item.content }));
  const toolResults = [];
  let finalResponse;
  for (let iteration = 0; iteration < 5; iteration += 1) {
    const response = await callProvider(provider, { messages, tools: toolDefinitions, openAIInput });
    finalResponse = response;
    if (!response.calls.length) break;
    const results = response.calls.map((call) => {
      try {
        const output = safeToolCall(call.name, call.arguments, tools.handlers);
        toolResults.push({ name: call.name, result: output });
        return { call, output };
      } catch (error) {
        const output = { error: error.message || 'Tool rejected invalid input.' };
        toolResults.push({ name: call.name, result: output });
        return { call, output };
      }
    });
    if (provider === 'gemini') {
      const modelParts = response.rawParts.filter((part) => part.functionCall);
      messages.push({ role: 'assistant', parts: modelParts });
      messages.push({ role: 'user', parts: results.map(({ call, output }) => ({ functionResponse: { name: call.name, response: output } })) });
    } else {
      openAIInput = [...openAIInput, ...response.output, ...results.map(({ call, output }) => ({ type: 'function_call_output', call_id: call.callId, output: JSON.stringify(output) }))];
    }
  }
  if (finalResponse?.calls?.length) throw new Error('The AI reached its tool-call limit. Please ask a narrower question.');
  return { ...finalResponse, toolResults };
}

function readConversation(db, restaurantId, adminId, conversationId) {
  const row = db.prepare('SELECT messages_json FROM conversations WHERE restaurant_id = ? AND admin_id = ? AND id = ?').get(restaurantId, adminId, conversationId);
  if (!row) return [];
  try { return JSON.parse(row.messages_json).filter((item) => ['user', 'assistant'].includes(item.role) && typeof item.content === 'string').slice(-18); }
  catch { return []; }
}

function saveConversation(db, restaurantId, adminId, conversationId, messages) {
  const timestamp = new Date().toISOString();
  db.prepare(`INSERT INTO conversations (id,restaurant_id,admin_id,messages_json,updated_at) VALUES (?,?,?,?,?)
    ON CONFLICT(restaurant_id,admin_id,id) DO UPDATE SET messages_json=excluded.messages_json,updated_at=excluded.updated_at`)
    .run(conversationId, restaurantId, adminId, JSON.stringify(messages.slice(-20)), timestamp);
}

function recordActivity(db, restaurantId, adminId, kind, provider, model, inputTokens, outputTokens, detail) {
  db.prepare('INSERT INTO ai_activity (id,restaurant_id,admin_id,kind,provider,model,input_tokens,output_tokens,created_at,detail) VALUES (?,?,?,?,?,?,?,?,?,?)')
    .run(`act-${crypto.randomUUID()}`, restaurantId, adminId, kind, provider, model, inputTokens, outputTokens, new Date().toISOString(), detail.slice(0, 400));
}

export function ruleBasedReply(message, tools) { return makeFallbackResult(message, tools).reply; }
export function ruleBasedResult(message, tools) { return makeFallbackResult(message, tools); }

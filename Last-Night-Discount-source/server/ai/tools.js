const unsafeStatuses = new Set(['Expired', 'Unsafe', 'Discarded']);
const safeNow = (item, now = Date.now()) => !unsafeStatuses.has(item.status) && (!item.safeDeadline || Date.parse(item.safeDeadline) > now);
const remaining = (item) => Math.max(0, item.prepared - item.sold - item.rescued);
const money = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

export const toolDefinitions = [
  { name: 'get_inventory', description: 'Return current restaurant inventory and remaining quantities. Optionally filter by category.', parameters: { type: 'object', properties: { category: { type: 'string' } }, additionalProperties: false } },
  { name: 'get_dish_inventory', description: 'Look up one dish by exact or partial name.', parameters: { type: 'object', properties: { dish_name: { type: 'string' } }, required: ['dish_name'], additionalProperties: false } },
  { name: 'get_low_stock_items', description: 'Return safe dishes with five or fewer remaining units.', parameters: { type: 'object', properties: {}, additionalProperties: false } },
  { name: 'get_today_sales', description: 'Return recorded order value and order count for today. The payment UI is demo-only, so do not describe totals as real settled revenue.', parameters: { type: 'object', properties: {}, additionalProperties: false } },
  { name: 'get_sales_by_dish', description: 'Return prepared, sold, rescued, and remaining quantities for each dish.', parameters: { type: 'object', properties: {}, additionalProperties: false } },
  { name: 'analyse_unsold_inventory', description: 'Rank safe dishes with remaining inventory by risk signals. Do not assume remaining food becomes waste.', parameters: { type: 'object', properties: {}, additionalProperties: false } },
  { name: 'estimate_potential_food_waste', description: 'Calculate remaining inventory weight exposed to possible waste, clearly labelled as a maximum exposure rather than actual waste.', parameters: { type: 'object', properties: {}, additionalProperties: false } },
  { name: 'generate_discount_offer', description: 'Deterministically calculate an individual dish price at a requested discount. Profit cannot be claimed without cost data.', parameters: { type: 'object', properties: { dish_name: { type: 'string' }, discount_percent: { type: 'integer', minimum: 5, maximum: 60 } }, required: ['dish_name', 'discount_percent'], additionalProperties: false } },
  { name: 'preview_combo_offer', description: 'Validate a proposed combo and calculate quantities and pricing from current safe inventory. This only creates a preview; it does not publish an offer.', parameters: { type: 'object', properties: { items: { type: 'array', minItems: 2, maxItems: 5, items: { type: 'object', properties: { dish_name: { type: 'string' }, quantity_per_combo: { type: 'integer', minimum: 1, maximum: 10 } }, required: ['dish_name', 'quantity_per_combo'], additionalProperties: false } }, discount_percent: { type: 'integer', minimum: 5, maximum: 60 }, expires_in_minutes: { type: 'integer', minimum: 15, maximum: 240 } }, required: ['items', 'discount_percent'], additionalProperties: false } },
  { name: 'get_active_orders', description: 'Return non-cancelled orders and their actual status.', parameters: { type: 'object', properties: {}, additionalProperties: false } },
  { name: 'save_ai_suggestion', description: 'Save a validated suggestion as a pending admin review item. This does not publish or change inventory.', parameters: { type: 'object', properties: { kind: { type: 'string', enum: ['combo', 'discount'] }, proposal: { type: 'object' } }, required: ['kind', 'proposal'], additionalProperties: false } }
];

export function createAgentTools(db, { restaurantId, adminId, now = () => Date.now() }) {
  const allInventory = () => db.prepare('SELECT * FROM inventory WHERE restaurant_id = ? ORDER BY name').all(restaurantId).map((row) => ({
    id: row.id, name: row.name, category: row.category, prepared: row.prepared, sold: row.sold,
    rescued: row.rescued, remaining: remaining(row), regularPrice: row.regular_price,
    status: row.status, weightKgPerUnit: row.weight_kg_per_unit, safeDeadline: row.safe_deadline,
    safeToOffer: safeNow({ status: row.status, safeDeadline: row.safe_deadline }, now())
  }));
  const findDish = (name) => {
    if (typeof name !== 'string' || !name.trim() || name.length > 100) throw new Error('Provide a valid dish name.');
    const q = name.trim().toLowerCase();
    const rows = allInventory();
    return rows.find((item) => item.name.toLowerCase() === q) || rows.find((item) => item.name.toLowerCase().includes(q));
  };
  const getOrders = () => db.prepare('SELECT id,status,total,payment_status,created_at,payload_json FROM orders WHERE restaurant_id = ? ORDER BY created_at DESC').all(restaurantId);

  const handlers = {
    get_inventory: ({ category } = {}) => {
      if (category !== undefined && (typeof category !== 'string' || category.length > 80)) throw new Error('Invalid category.');
      const items = allInventory().filter((i) => !category || i.category.toLowerCase() === category.toLowerCase());
      return { items, totalItems: items.length, asOf: new Date(now()).toISOString() };
    },
    get_dish_inventory: ({ dish_name }) => {
      const item = findDish(dish_name);
      if (!item) return { found: false, message: 'No matching dish in current inventory.' };
      return { found: true, item };
    },
    get_low_stock_items: () => ({ items: allInventory().filter((i) => i.safeToOffer && i.remaining > 0 && i.remaining <= 5) }),
    get_today_sales: () => {
      const today = new Date(now()); today.setHours(0, 0, 0, 0);
      const orders = getOrders().filter((o) => Date.parse(o.created_at) >= today.getTime() && o.status !== 'Cancelled');
      return { recordedOrderValue: money(orders.reduce((sum, o) => sum + o.total, 0)), orderCount: orders.length, source: 'recorded_orders', paymentMode: 'demo_only', note: 'Payment processing is simulated; real settled revenue is unavailable.', currency: 'INR' };
    },
    get_sales_by_dish: () => ({ items: allInventory().map(({ name, prepared, sold, rescued, remaining: left }) => ({ name, prepared, sold, rescued, remaining: left })) }),
    analyse_unsold_inventory: () => {
      const items = allInventory().filter((i) => i.remaining > 0 && i.safeToOffer).map((item) => {
        const hours = item.safeDeadline ? (Date.parse(item.safeDeadline) - now()) / 3600000 : null;
        const unsoldShare = item.prepared > 0 ? item.remaining / item.prepared : 0;
        const riskSignals = [];
        if (item.status === 'At Risk') riskSignals.push('inventory is marked At Risk');
        if (unsoldShare >= 0.35) riskSignals.push(`${Math.round(unsoldShare * 100)}% of prepared quantity remains`);
        if (hours !== null && hours <= 1) riskSignals.push('safe serving deadline is within one hour');
        if (item.sold === 0) riskSignals.push('no regular sales are recorded');
        const score = (item.status === 'At Risk' ? 2 : 0) + (unsoldShare >= 0.35 ? 1 : 0) + (hours !== null && hours <= 1 ? 2 : 0) + (item.sold === 0 ? 1 : 0);
        return { name: item.name, remaining: item.remaining, status: item.status, hoursUntilSafeDeadline: hours === null ? null : Math.max(0, Math.round(hours * 10) / 10), risk: score >= 3 ? 'high' : score >= 1 ? 'watch' : 'lower', signals: riskSignals.length ? riskSignals : ['remaining stock is present; no strong risk signal from available data'], estimate: 'Risk signal only; historical velocity and closing-time data are not available.' };
      }).sort((a, b) => ({ high: 0, watch: 1, lower: 2 }[a.risk] - { high: 0, watch: 1, lower: 2 }[b.risk] || b.remaining - a.remaining));
      return { items, basis: 'Current inventory status, remaining share, and recorded safe deadline. No historical sales velocity is available.' };
    },
    estimate_potential_food_waste: () => {
      const items = allInventory().filter((i) => i.remaining > 0 && i.safeToOffer).map((i) => ({ name: i.name, remaining: i.remaining, potentialExposureKg: money(i.remaining * i.weightKgPerUnit), status: i.status }));
      return { items, maximumExposureKg: money(items.reduce((sum, i) => sum + i.potentialExposureKg, 0)), label: 'Maximum remaining-stock exposure, not actual or predicted waste.', uncertainty: 'No historical demand velocity or closing-time schedule is available.' };
    },
    generate_discount_offer: ({ dish_name, discount_percent }) => {
      const item = findDish(dish_name);
      if (!item) return { found: false, message: 'No matching dish in current inventory.' };
      validateDiscount(discount_percent);
      if (!item.safeToOffer || item.remaining <= 0) throw new Error(`${item.name} is unsafe, expired, or has no remaining stock.`);
      return { kind: 'discount', dish: item.name, availableQuantity: item.remaining, originalPrice: money(item.regularPrice), discountPercent: discount_percent, discountedPrice: money(item.regularPrice * (1 - discount_percent / 100)), estimatedRevenueAtFullSellThrough: money(item.remaining * item.regularPrice * (1 - discount_percent / 100)), expectedStockRemaining: 0, expiry: item.safeDeadline, foodCost: null, profitability: 'Cannot determine profitability: ingredient/food cost data is not available.', requiresAdminApproval: true };
    },
    preview_combo_offer: ({ items, discount_percent, expires_in_minutes = 90 }) => previewCombo(items, discount_percent, expires_in_minutes, findDish, now),
    get_active_orders: () => ({ items: getOrders().filter((o) => !['Cancelled', 'Delivered'].includes(o.status)).map((o) => ({ id: o.id, status: o.status, total: o.total, paymentStatus: o.payment_status, createdAt: o.created_at })) }),
    save_ai_suggestion: ({ kind, proposal }) => {
      if (!['combo', 'discount'].includes(kind) || !proposal || typeof proposal !== 'object' || Array.isArray(proposal) || JSON.stringify(proposal).length > 10000) throw new Error('Invalid or oversized suggestion.');
      const id = `sug-${crypto.randomUUID()}`;
      const timestamp = new Date(now()).toISOString();
      db.prepare('INSERT INTO suggestions (id,restaurant_id,admin_id,status,kind,proposal_json,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)').run(id, restaurantId, adminId, 'pending', kind, JSON.stringify(proposal), timestamp, timestamp);
      return { saved: true, suggestionId: id, status: 'pending', kind, proposal, message: 'Saved for admin review. No marketplace data was changed.' };
    }
  };
  return { handlers, inventory: allInventory, orders: getOrders };
}

function validateDiscount(value) {
  if (!Number.isInteger(value) || value < 5 || value > 60) throw new Error('Discount must be a whole number from 5% to 60%.');
}

function previewCombo(items, discountPercent, expiresInMinutes, findDish, now) {
  if (!Array.isArray(items) || items.length < 2 || items.length > 5) throw new Error('A combo must contain 2 to 5 dishes.');
  validateDiscount(discountPercent);
  if (!Number.isInteger(expiresInMinutes) || expiresInMinutes < 15 || expiresInMinutes > 240) throw new Error('Expiry must be 15 to 240 minutes.');
  const seen = new Set();
  const resolved = items.map((entry) => {
    if (!entry || typeof entry !== 'object' || !Number.isInteger(entry.quantity_per_combo) || entry.quantity_per_combo < 1 || entry.quantity_per_combo > 10) throw new Error('Each combo dish quantity must be a whole number from 1 to 10.');
    const dish = findDish(entry.dish_name);
    if (!dish) throw new Error(`Dish not found: ${String(entry.dish_name).slice(0, 100)}`);
    if (seen.has(dish.id)) throw new Error(`Duplicate dish: ${dish.name}`);
    if (!dish.safeToOffer) throw new Error(`${dish.name} is past its safe deadline or marked unsafe.`);
    if (dish.remaining <= 0) throw new Error(`${dish.name} has no available stock.`);
    seen.add(dish.id);
    return { dish, quantityPerCombo: entry.quantity_per_combo };
  });
  const maxQuantity = Math.min(...resolved.map(({ dish, quantityPerCombo }) => Math.floor(dish.remaining / quantityPerCombo)));
  if (maxQuantity < 1) throw new Error('The proposed quantities exceed safe available inventory.');
  const originalPrice = money(resolved.reduce((sum, row) => sum + row.dish.regularPrice * row.quantityPerCombo, 0));
  const discountedPrice = money(originalPrice * (1 - discountPercent / 100));
  const expiry = new Date(Math.min(now() + expiresInMinutes * 60000, ...resolved.map(({ dish }) => dish.safeDeadline ? Date.parse(dish.safeDeadline) : Infinity))).toISOString();
  return { kind: 'combo', items: resolved.map(({ dish, quantityPerCombo }) => ({ dishId: dish.id, dish: dish.name, quantityPerCombo, available: dish.remaining, expectedRemainingAtMax: dish.remaining - maxQuantity * quantityPerCombo })), maxQuantity, originalPrice, discountPercent, discountedPrice, estimatedRevenueAtFullSellThrough: money(maxQuantity * discountedPrice), expiry, profitability: 'Cannot determine profitability: ingredient/food cost data is not available.', requiresAdminApproval: true, published: false };
}

export { remaining, safeNow, previewCombo };

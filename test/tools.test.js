import test from 'node:test';
import assert from 'node:assert/strict';
import { createDatabase } from '../server/db/database.js';
import { createAgentTools } from '../server/ai/tools.js';

function setup() {
  const db = createDatabase(':memory:');
  return { db, tools: createAgentTools(db, { restaurantId: 'demo-restaurant', adminId: 'test-admin' }) };
}

test('inventory tools read exact seeded quantities', () => {
  const { db, tools } = setup();
  const result = tools.handlers.get_dish_inventory({ dish_name: 'idli' });
  assert.equal(result.found, true);
  assert.equal(result.item.prepared, 50);
  assert.equal(result.item.sold, 30);
  assert.equal(result.item.remaining, 20);
  db.close();
});

test('discount arithmetic is deterministic and does not claim profitability without costs', () => {
  const { db, tools } = setup();
  const result = tools.handlers.generate_discount_offer({ dish_name: 'idli', discount_percent: 20 });
  assert.equal(result.discountedPrice, 20);
  assert.equal(result.availableQuantity, 20);
  assert.equal(result.estimatedRevenueAtFullSellThrough, 400);
  assert.match(result.profitability, /Cannot determine profitability/);
  db.close();
});

test('combo preview caps quantity at available stock and calculates exact price', () => {
  const { db, tools } = setup();
  const result = tools.handlers.preview_combo_offer({
    items: [{ dish_name: 'idli', quantity_per_combo: 2 }, { dish_name: 'medu vada', quantity_per_combo: 2 }],
    discount_percent: 25, expires_in_minutes: 90
  });
  assert.equal(result.maxQuantity, 10);
  assert.equal(result.originalPrice, 110);
  assert.equal(result.discountedPrice, 82.5);
  assert.equal(result.estimatedRevenueAtFullSellThrough, 825);
  assert.ok(result.items.every((item) => item.expectedRemainingAtMax >= 0));
  db.close();
});

test('combo preview excludes unsafe or expired inventory', () => {
  const { db, tools } = setup();
  db.prepare("UPDATE inventory SET status='Expired' WHERE id='item-vada'").run();
  assert.throws(() => tools.handlers.preview_combo_offer({
    items: [{ dish_name: 'idli', quantity_per_combo: 1 }, { dish_name: 'medu vada', quantity_per_combo: 1 }],
    discount_percent: 20, expires_in_minutes: 60
  }), /past its safe deadline or marked unsafe/);
  db.close();
});

test('sales summary reports recorded orders only', () => {
  const { db, tools } = setup();
  const today = new Date().toISOString();
  db.prepare("INSERT INTO orders (restaurant_id,id,status,total,payment_status,created_at,payload_json) VALUES ('demo-restaurant','test-1','Delivered',123,'Paid',?,'{}')").run(today);
  const result = tools.handlers.get_today_sales();
  assert.equal(result.recordedOrderValue, 123);
  assert.equal(result.paymentMode, 'demo_only');
  assert.equal(result.note.includes('simulated'), true);
  assert.equal(result.orderCount, 1);
  assert.equal(result.source, 'recorded_orders');
  db.close();
});

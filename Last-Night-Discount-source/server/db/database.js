import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const starterInventory = [
  ['item-idli','Idli','South Indian',50,30,0,25,'Safe',0.07],
  ['item-vada','Medu Vada','South Indian',50,30,0,30,'Safe',0.08],
  ['item-sambar','Sambar Bowl','Accompaniment',40,20,0,20,'Safe',0.18],
  ['item-chutney','Coconut Chutney','Accompaniment',40,20,0,15,'Safe',0.06],
  ['item-dosa','Masala Dosa','South Indian',30,18,0,90,'Safe',0.22],
  ['item-uttapam','Uttapam','South Indian',25,14,0,85,'At Risk',0.20],
  ['item-pbm','Paneer Butter Masala','Indian',25,15,0,160,'Safe',0.28],
  ['item-dal-makhani','Dal Makhani','Indian',28,18,0,140,'Safe',0.30],
  ['item-rajma','Rajma Chawal','Indian',30,20,0,120,'Safe',0.35],
  ['item-chole','Chole Bhature','Indian',26,16,0,110,'At Risk',0.32],
  ['item-aloo-gobi','Aloo Gobi','Indian',24,14,0,100,'Safe',0.24],
  ['item-mix-veg','Mix Veg','Indian',24,15,0,110,'Safe',0.25],
  ['item-biryani','Biryani','Indian',30,18,0,180,'At Risk',0.38],
  ['item-chilli-paneer','Paneer Chilli','Indo-Chinese',25,16,0,150,'Safe',0.25],
  ['item-fried-rice','Veg Fried Rice','Indo-Chinese',32,20,0,130,'Safe',0.32],
  ['item-noodles','Veg Hakka Noodles','Indo-Chinese',35,22,0,120,'Safe',0.30],
  ['item-manchurian','Veg Manchurian','Indo-Chinese',40,26,0,130,'At Risk',0.25],
  ['item-chilli-potato','Chilli Potato','Indo-Chinese',28,16,0,110,'At Risk',0.22],
  ['item-momos','Momos','Snacks',40,15,0,120,'Safe',0.28]
];

export function createDatabase(filename = ':memory:') {
  if (filename !== ':memory:') fs.mkdirSync(path.dirname(filename), { recursive: true });
  const db = new DatabaseSync(filename);
  db.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
  if (filename !== ':memory:') db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL;');
  db.exec(`
    CREATE TABLE IF NOT EXISTS inventory (
      restaurant_id TEXT NOT NULL, id TEXT NOT NULL, name TEXT NOT NULL,
      category TEXT NOT NULL, prepared INTEGER NOT NULL CHECK(prepared >= 0),
      sold INTEGER NOT NULL CHECK(sold >= 0), rescued INTEGER NOT NULL DEFAULT 0 CHECK(rescued >= 0),
      regular_price REAL NOT NULL CHECK(regular_price >= 0), status TEXT NOT NULL,
      weight_kg_per_unit REAL NOT NULL DEFAULT 0, safe_deadline TEXT, updated_at TEXT NOT NULL,
      PRIMARY KEY (restaurant_id, id), CHECK(sold + rescued <= prepared)
    );
    CREATE TABLE IF NOT EXISTS orders (
      restaurant_id TEXT NOT NULL, id TEXT NOT NULL, status TEXT NOT NULL,
      total REAL NOT NULL CHECK(total >= 0), payment_status TEXT NOT NULL DEFAULT 'Unknown',
      created_at TEXT NOT NULL, payload_json TEXT NOT NULL,
      PRIMARY KEY (restaurant_id, id)
    );
    CREATE TABLE IF NOT EXISTS suggestions (
      id TEXT PRIMARY KEY, restaurant_id TEXT NOT NULL, admin_id TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('pending','approved','rejected')),
      kind TEXT NOT NULL, proposal_json TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS offers (
      id TEXT PRIMARY KEY, restaurant_id TEXT NOT NULL, suggestion_id TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('published','paused','expired')),
      kind TEXT NOT NULL, offer_json TEXT NOT NULL, published_at TEXT NOT NULL,
      UNIQUE (restaurant_id, suggestion_id)
    );
    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT NOT NULL, restaurant_id TEXT NOT NULL, admin_id TEXT NOT NULL,
      messages_json TEXT NOT NULL, updated_at TEXT NOT NULL,
      PRIMARY KEY (restaurant_id, admin_id, id)
    );
    CREATE TABLE IF NOT EXISTS ai_activity (
      id TEXT PRIMARY KEY, restaurant_id TEXT NOT NULL, admin_id TEXT NOT NULL,
      kind TEXT NOT NULL, provider TEXT NOT NULL, model TEXT NOT NULL,
      input_tokens INTEGER, output_tokens INTEGER, created_at TEXT NOT NULL, detail TEXT NOT NULL
    );
  `);
  seedInventory(db);
  return db;
}

export function resetRestaurantDemoData(db, restaurantId = 'demo-restaurant') {
  db.exec('BEGIN IMMEDIATE');
  try {
    for (const table of ['offers', 'suggestions', 'conversations', 'ai_activity', 'orders', 'inventory']) {
      db.prepare(`DELETE FROM ${table} WHERE restaurant_id = ?`).run(restaurantId);
    }
    seedInventory(db, restaurantId);
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

function seedInventory(db, restaurantId = 'demo-restaurant') {
  const stmt = db.prepare(`INSERT OR IGNORE INTO inventory
    (restaurant_id,id,name,category,prepared,sold,rescued,regular_price,status,weight_kg_per_unit,safe_deadline,updated_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`);
  const now = new Date();
  for (const [id,name,category,prepared,sold,rescued,price,status,weight] of starterInventory) {
    stmt.run(restaurantId,id,name,category,prepared,sold,rescued,price,status,weight,new Date(now.getTime()+7200000).toISOString(),now.toISOString());
  }
  const refreshExpiredDemoDeadline = db.prepare(`UPDATE inventory SET safe_deadline=?,updated_at=?
    WHERE restaurant_id=? AND id=? AND status IN ('Safe','At Risk') AND safe_deadline IS NOT NULL AND safe_deadline <= ?`);
  for (const [id] of starterInventory) {
    refreshExpiredDemoDeadline.run(new Date(now.getTime() + 7200000).toISOString(), now.toISOString(), restaurantId, id, now.toISOString());
  }
}

export const starterItems = starterInventory;

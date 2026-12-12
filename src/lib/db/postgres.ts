import { Pool } from 'pg';
import { createInitialSettings } from '../seed';
import type { BusinessSettings, CustomerReview, MenuItem, Order } from '../types';

let poolInstance: Pool | null = null;
let initPromise: Promise<void> | null = null;

function getConnectionString(): string {
  return (
    process.env.POSTGRES_URL?.trim() ||
    process.env.DATABASE_URL?.trim() ||
    ''
  );
}

function getPool(): Pool {
  if (poolInstance) return poolInstance;
  const conn = getConnectionString();
  if (!conn) {
    throw new Error('Postgres connection string is not configured.');
  }
  const isLocal = conn.includes('localhost') || conn.includes('127.0.0.1');
  poolInstance = new Pool({
    connectionString: conn,
    max: 5,
    ssl: isLocal ? undefined : { rejectUnauthorized: false },
  });
  return poolInstance;
}

async function ensureSchema(): Promise<Pool> {
  const pool = getPool();
  if (!initPromise) {
    initPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS mehmoz_settings (
          id TEXT PRIMARY KEY,
          payload JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS mehmoz_menu_items (
          id TEXT PRIMARY KEY,
          payload JSONB NOT NULL,
          sort_order INTEGER NOT NULL DEFAULT 0,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS mehmoz_orders (
          id TEXT PRIMARY KEY,
          payload JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS mehmoz_reviews (
          id TEXT PRIMARY KEY,
          payload JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);

      const existing = await pool.query(
        'SELECT payload FROM mehmoz_settings WHERE id = $1',
        ['default']
      );
      if (existing.rowCount === 0) {
        const seed = createInitialSettings();
        await pool.query(
          'INSERT INTO mehmoz_settings (id, payload, updated_at) VALUES ($1, $2::jsonb, NOW()) ON CONFLICT (id) DO NOTHING',
          ['default', JSON.stringify(seed)]
        );
      }
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;
  return pool;
}

export async function pgGetSettings(): Promise<BusinessSettings> {
  const pool = await ensureSchema();
  const res = await pool.query<{ payload: BusinessSettings }>(
    'SELECT payload FROM mehmoz_settings WHERE id = $1',
    ['default']
  );
  if (res.rows[0]?.payload) return res.rows[0].payload;
  const seed = createInitialSettings();
  await pgSaveSettings(seed);
  return seed;
}

export async function pgSaveSettings(settings: BusinessSettings): Promise<BusinessSettings> {
  const pool = await ensureSchema();
  await pool.query(
    `INSERT INTO mehmoz_settings (id, payload, updated_at)
     VALUES ($1, $2::jsonb, NOW())
     ON CONFLICT (id) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`,
    ['default', JSON.stringify(settings)]
  );
  return settings;
}

export async function pgListMenuItems(): Promise<MenuItem[]> {
  const pool = await ensureSchema();
  const res = await pool.query<{ payload: MenuItem }>(
    'SELECT payload FROM mehmoz_menu_items ORDER BY sort_order ASC, updated_at DESC'
  );
  return res.rows.map((r) => r.payload);
}

export async function pgSaveMenuItems(items: MenuItem[]): Promise<MenuItem[]> {
  const pool = await ensureSchema();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM mehmoz_menu_items');
    for (let i = 0; i < items.length; i++) {
      await client.query(
        `INSERT INTO mehmoz_menu_items (id, payload, sort_order, updated_at)
         VALUES ($1, $2::jsonb, $3, NOW())`,
        [items[i].id, JSON.stringify(items[i]), i]
      );
    }
    await client.query('COMMIT');
    return items;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function pgUpsertMenuItem(item: MenuItem): Promise<MenuItem> {
  const pool = await ensureSchema();
  await pool.query(
    `INSERT INTO mehmoz_menu_items (id, payload, sort_order, updated_at)
     VALUES ($1, $2::jsonb, (SELECT COALESCE(MAX(sort_order) + 1, 0) FROM mehmoz_menu_items), NOW())
     ON CONFLICT (id) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`,
    [item.id, JSON.stringify(item)]
  );
  return item;
}

export async function pgDeleteMenuItem(id: string): Promise<boolean> {
  const pool = await ensureSchema();
  const res = await pool.query('DELETE FROM mehmoz_menu_items WHERE id = $1', [id]);
  return (res.rowCount ?? 0) > 0;
}

export async function pgListOrders(): Promise<Order[]> {
  const pool = await ensureSchema();
  const res = await pool.query<{ payload: Order }>(
    'SELECT payload FROM mehmoz_orders ORDER BY created_at DESC'
  );
  return res.rows.map((r) => r.payload);
}

export async function pgGetOrder(id: string): Promise<Order | null> {
  const pool = await ensureSchema();
  const res = await pool.query<{ payload: Order }>(
    'SELECT payload FROM mehmoz_orders WHERE id = $1',
    [id]
  );
  return res.rows[0]?.payload ?? null;
}

export async function pgSaveOrder(order: Order): Promise<Order> {
  const pool = await ensureSchema();
  await pool.query(
    `INSERT INTO mehmoz_orders (id, payload, created_at, updated_at)
     VALUES ($1, $2::jsonb, $3::timestamptz, $4::timestamptz)
     ON CONFLICT (id) DO UPDATE SET payload = EXCLUDED.payload, updated_at = EXCLUDED.updated_at`,
    [order.id, JSON.stringify(order), order.createdAt, order.updatedAt]
  );
  return order;
}

export async function pgListReviews(): Promise<CustomerReview[]> {
  const pool = await ensureSchema();
  const res = await pool.query<{ payload: CustomerReview }>(
    'SELECT payload FROM mehmoz_reviews ORDER BY created_at DESC'
  );
  return res.rows.map((r) => r.payload);
}

export async function pgSaveReview(review: CustomerReview): Promise<CustomerReview> {
  const pool = await ensureSchema();
  await pool.query(
    `INSERT INTO mehmoz_reviews (id, payload, created_at)
     VALUES ($1, $2::jsonb, $3::timestamptz)
     ON CONFLICT (id) DO UPDATE SET payload = EXCLUDED.payload`,
    [review.id, JSON.stringify(review), review.createdAt]
  );
  return review;
}

export async function pgDeleteReview(id: string): Promise<boolean> {
  const pool = await ensureSchema();
  const res = await pool.query('DELETE FROM mehmoz_reviews WHERE id = $1', [id]);
  return (res.rowCount ?? 0) > 0;
}

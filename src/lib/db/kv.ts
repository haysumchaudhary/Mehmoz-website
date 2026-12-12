import { createInitialSettings } from '../seed';
import type { BusinessSettings, CustomerReview, MenuItem, Order } from '../types';

const KEYS = {
  settings: 'mehmoz:v1:settings',
  menu: 'mehmoz:v1:menu',
  orders: 'mehmoz:v1:orders',
  reviews: 'mehmoz:v1:reviews',
} as const;

function getKvConfig(): { url: string; token: string } {
  const url =
    process.env.KV_REST_API_URL?.trim() ||
    process.env.UPSTASH_REDIS_REST_URL?.trim() ||
    '';
  const token =
    process.env.KV_REST_API_TOKEN?.trim() ||
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim() ||
    '';
  if (!url || !token) {
    throw new Error('KV REST API credentials are not configured.');
  }
  return { url: url.replace(/\/+$/, ''), token };
}

async function kvCommand<T = unknown>(command: unknown[]): Promise<T> {
  const { url, token } = getKvConfig();
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
    cache: 'no-store',
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`KV command failed (${res.status}): ${body}`);
  }

  const data = (await res.json()) as { result: T; error?: string };
  if (data.error) {
    throw new Error(`KV error: ${data.error}`);
  }
  return data.result;
}

export async function kvGetSettings(): Promise<BusinessSettings> {
  const raw = await kvCommand<string | null>(['GET', KEYS.settings]);
  if (raw) {
    try {
      return JSON.parse(raw) as BusinessSettings;
    } catch {
      // fall through to seed
    }
  }
  const initial = createInitialSettings();
  await kvCommand(['SET', KEYS.settings, JSON.stringify(initial)]);
  return initial;
}

export async function kvSaveSettings(settings: BusinessSettings): Promise<BusinessSettings> {
  await kvCommand(['SET', KEYS.settings, JSON.stringify(settings)]);
  return settings;
}

export async function kvGetMenu(): Promise<MenuItem[]> {
  const raw = await kvCommand<string | null>(['GET', KEYS.menu]);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MenuItem[]) : [];
  } catch {
    return [];
  }
}

export async function kvSaveMenu(items: MenuItem[]): Promise<MenuItem[]> {
  await kvCommand(['SET', KEYS.menu, JSON.stringify(items)]);
  return items;
}

export async function kvGetOrders(): Promise<Order[]> {
  const raw = await kvCommand<string | null>(['GET', KEYS.orders]);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Order[]) : [];
  } catch {
    return [];
  }
}

export async function kvSaveOrders(orders: Order[]): Promise<Order[]> {
  await kvCommand(['SET', KEYS.orders, JSON.stringify(orders)]);
  return orders;
}

export async function kvGetReviews(): Promise<CustomerReview[]> {
  const raw = await kvCommand<string | null>(['GET', KEYS.reviews]);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CustomerReview[]) : [];
  } catch {
    return [];
  }
}

export async function kvSaveReviews(reviews: CustomerReview[]): Promise<CustomerReview[]> {
  await kvCommand(['SET', KEYS.reviews, JSON.stringify(reviews)]);
  return reviews;
}

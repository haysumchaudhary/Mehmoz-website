import { createInitialSettings } from '../seed';
import type {
  BusinessSettings,
  CustomerReview,
  MenuItem,
  Order,
  OrderStatus,
} from '../types';
import { mutateFileDb, readFileDb } from './file';
import {
  kvGetMenu,
  kvGetOrders,
  kvGetReviews,
  kvGetSettings,
  kvSaveMenu,
  kvSaveOrders,
  kvSaveReviews,
  kvSaveSettings,
} from './kv';
import {
  pgDeleteMenuItem,
  pgDeleteReview,
  pgGetOrder,
  pgGetSettings,
  pgListMenuItems,
  pgListOrders,
  pgListReviews,
  pgSaveMenuItems,
  pgSaveOrder,
  pgSaveReview,
  pgSaveSettings,
  pgUpsertMenuItem,
} from './postgres';

export type StorageBackend = 'postgres' | 'kv' | 'local-file' | 'vercel-ephemeral';

export function getStorageMeta(): { backend: StorageBackend; persistent: boolean } {
  if (process.env.POSTGRES_URL?.trim() || process.env.DATABASE_URL?.trim()) {
    return { backend: 'postgres', persistent: true };
  }
  if (
    (process.env.KV_REST_API_URL?.trim() && process.env.KV_REST_API_TOKEN?.trim()) ||
    (process.env.UPSTASH_REDIS_REST_URL?.trim() && process.env.UPSTASH_REDIS_REST_TOKEN?.trim())
  ) {
    return { backend: 'kv', persistent: true };
  }
  if (process.env.VERCEL === '1') {
    return { backend: 'vercel-ephemeral', persistent: false };
  }
  return { backend: 'local-file', persistent: true };
}

export function normalizeSettings(
  raw: Partial<BusinessSettings> | null | undefined
): BusinessSettings {
  const defaults = createInitialSettings();
  if (!raw || typeof raw !== 'object') return defaults;

  const merged: BusinessSettings = {
    ...defaults,
    ...raw,
    deliveryAreas: Array.isArray(raw.deliveryAreas) ? raw.deliveryAreas : defaults.deliveryAreas,
    openingHours: Array.isArray(raw.openingHours) ? raw.openingHours : defaults.openingHours,
    estimatedDeliveryMinutes:
      typeof raw.estimatedDeliveryMinutes === 'number' &&
      Number.isFinite(raw.estimatedDeliveryMinutes) &&
      raw.estimatedDeliveryMinutes > 0
        ? raw.estimatedDeliveryMinutes
        : defaults.estimatedDeliveryMinutes,
    flatDeliveryFee:
      raw.flatDeliveryFee === undefined ? defaults.flatDeliveryFee : raw.flatDeliveryFee,
    freeDeliveryAbove:
      raw.freeDeliveryAbove === undefined ? defaults.freeDeliveryAbove : raw.freeDeliveryAbove,
    minimumOrder: raw.minimumOrder === undefined ? defaults.minimumOrder : raw.minimumOrder,
    googleRating: raw.googleRating === undefined ? defaults.googleRating : raw.googleRating,
    googleReviewCount:
      raw.googleReviewCount === undefined ? defaults.googleReviewCount : raw.googleReviewCount,
  };

  // Upgrade unconfirmed area placeholder from initial deployment to owner-confirmed 130-F1 address
  if (merged.addressStatus === 'AREA_CONFIRMED_FULL_STREET_ADDRESS_NOT_PROVIDED') {
    merged.addressFull = defaults.addressFull;
    merged.addressDisplay = defaults.addressDisplay;
    merged.area = defaults.area;
    merged.addressStatus = defaults.addressStatus;
  }

  return merged;
}

export async function getSettings(): Promise<BusinessSettings> {
  const { backend } = getStorageMeta();
  if (backend === 'postgres') return normalizeSettings(await pgGetSettings());
  if (backend === 'kv') return normalizeSettings(await kvGetSettings());
  const state = await readFileDb();
  return normalizeSettings(state.settings);
}

export async function updateSettings(
  patch: Partial<BusinessSettings>
): Promise<BusinessSettings> {
  const { backend } = getStorageMeta();
  const now = new Date().toISOString();

  const applyPatch = (current: BusinessSettings): BusinessSettings => {
    const next: BusinessSettings = {
      ...current,
      ...patch,
      updatedAt: now,
    };
    if (patch.whatsappNumber !== undefined) {
      const num = patch.whatsappNumber.replace(/[^0-9]/g, '');
      next.whatsappNumber = num;
      next.whatsappChatUrl = `https://wa.me/${num}`;
      next.whatsappCatalogueUrl = `https://wa.me/c/${num}`;
    }
    return next;
  };

  if (backend === 'postgres') {
    const current = normalizeSettings(await pgGetSettings());
    return pgSaveSettings(applyPatch(current));
  }
  if (backend === 'kv') {
    const current = normalizeSettings(await kvGetSettings());
    return kvSaveSettings(applyPatch(current));
  }
  return mutateFileDb((state) => {
    state.settings = applyPatch(normalizeSettings(state.settings));
    return state.settings;
  });
}

export async function listMenuItems(): Promise<MenuItem[]> {
  const { backend } = getStorageMeta();
  if (backend === 'postgres') return pgListMenuItems();
  if (backend === 'kv') return kvGetMenu();
  const state = await readFileDb();
  return state.menu;
}

export async function getMenuItem(id: string): Promise<MenuItem | null> {
  const items = await listMenuItems();
  return items.find((item) => item.id === id) ?? null;
}

export async function upsertMenuItem(item: MenuItem): Promise<MenuItem> {
  const { backend } = getStorageMeta();
  if (backend === 'postgres') return pgUpsertMenuItem(item);
  if (backend === 'kv') {
    const items = await kvGetMenu();
    const idx = items.findIndex((x) => x.id === item.id);
    if (idx >= 0) items[idx] = item;
    else items.push(item);
    await kvSaveMenu(items);
    return item;
  }
  return mutateFileDb((state) => {
    const idx = state.menu.findIndex((x) => x.id === item.id);
    if (idx >= 0) state.menu[idx] = item;
    else state.menu.push(item);
    return item;
  });
}

export async function deleteMenuItem(id: string): Promise<boolean> {
  const { backend } = getStorageMeta();
  if (backend === 'postgres') return pgDeleteMenuItem(id);
  if (backend === 'kv') {
    const items = await kvGetMenu();
    const next = items.filter((x) => x.id !== id);
    if (next.length === items.length) return false;
    await kvSaveMenu(next);
    return true;
  }
  return mutateFileDb((state) => {
    const before = state.menu.length;
    state.menu = state.menu.filter((x) => x.id !== id);
    return state.menu.length < before;
  });
}

export async function importMenuItems(
  incoming: MenuItem[],
  mode: 'merge' | 'replace'
): Promise<MenuItem[]> {
  const { backend } = getStorageMeta();
  const now = new Date().toISOString();

  const applyImport = (current: MenuItem[]): MenuItem[] => {
    if (mode === 'replace') {
      return incoming;
    }
    const map = new Map(current.map((item) => [item.id, item]));
    for (const item of incoming) {
      map.set(item.id, item);
    }
    return Array.from(map.values());
  };

  let saved: MenuItem[];
  if (backend === 'postgres') {
    const current = mode === 'replace' ? [] : await pgListMenuItems();
    saved = await pgSaveMenuItems(applyImport(current));
    const settings = await pgGetSettings();
    await pgSaveSettings({ ...settings, catalogueLastVerified: now, updatedAt: now });
    return saved;
  }
  if (backend === 'kv') {
    const current = mode === 'replace' ? [] : await kvGetMenu();
    saved = await kvSaveMenu(applyImport(current));
    const settings = await kvGetSettings();
    await kvSaveSettings({ ...settings, catalogueLastVerified: now, updatedAt: now });
    return saved;
  }
  return mutateFileDb((state) => {
    state.menu = applyImport(state.menu);
    state.settings.catalogueLastVerified = now;
    state.settings.updatedAt = now;
    return state.menu;
  });
}

export async function bulkUpdateMenuItems(
  updates: Array<{ id: string; price?: number; available?: boolean }>
): Promise<MenuItem[]> {
  const { backend } = getStorageMeta();
  const now = new Date().toISOString();
  const updateMap = new Map(updates.map((u) => [u.id, u]));

  const applyUpdates = (current: MenuItem[]): MenuItem[] =>
    current.map((item) => {
      const patch = updateMap.get(item.id);
      if (!patch) return item;
      return {
        ...item,
        price: patch.price !== undefined ? patch.price : item.price,
        available: patch.available !== undefined ? patch.available : item.available,
        updatedAt: now,
      };
    });

  if (backend === 'postgres') {
    const current = await pgListMenuItems();
    return pgSaveMenuItems(applyUpdates(current));
  }
  if (backend === 'kv') {
    const current = await kvGetMenu();
    return kvSaveMenu(applyUpdates(current));
  }
  return mutateFileDb((state) => {
    state.menu = applyUpdates(state.menu);
    return state.menu;
  });
}

export async function listOrders(): Promise<Order[]> {
  const { backend } = getStorageMeta();
  if (backend === 'postgres') return pgListOrders();
  if (backend === 'kv') {
    const orders = await kvGetOrders();
    return [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  const state = await readFileDb();
  return [...state.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getOrder(id: string): Promise<Order | null> {
  const { backend } = getStorageMeta();
  if (backend === 'postgres') return pgGetOrder(id);
  if (backend === 'kv') {
    const orders = await kvGetOrders();
    return orders.find((o) => o.id === id) ?? null;
  }
  const state = await readFileDb();
  return state.orders.find((o) => o.id === id) ?? null;
}

export async function createOrder(order: Order): Promise<Order> {
  const { backend } = getStorageMeta();
  if (backend === 'postgres') return pgSaveOrder(order);
  if (backend === 'kv') {
    const orders = await kvGetOrders();
    orders.unshift(order);
    await kvSaveOrders(orders);
    return order;
  }
  return mutateFileDb((state) => {
    state.orders.unshift(order);
    return order;
  });
}

export async function updateOrder(
  id: string,
  patch: { status?: OrderStatus; adminNotes?: string }
): Promise<Order | null> {
  const { backend } = getStorageMeta();
  const now = new Date().toISOString();

  if (backend === 'postgres') {
    const existing = await pgGetOrder(id);
    if (!existing) return null;
    const next: Order = {
      ...existing,
      status: patch.status ?? existing.status,
      adminNotes: patch.adminNotes !== undefined ? patch.adminNotes : existing.adminNotes,
      updatedAt: now,
    };
    return pgSaveOrder(next);
  }
  if (backend === 'kv') {
    const orders = await kvGetOrders();
    const idx = orders.findIndex((o) => o.id === id);
    if (idx === -1) return null;
    orders[idx] = {
      ...orders[idx],
      status: patch.status ?? orders[idx].status,
      adminNotes: patch.adminNotes !== undefined ? patch.adminNotes : orders[idx].adminNotes,
      updatedAt: now,
    };
    await kvSaveOrders(orders);
    return orders[idx];
  }
  return mutateFileDb((state) => {
    const idx = state.orders.findIndex((o) => o.id === id);
    if (idx === -1) return null;
    state.orders[idx] = {
      ...state.orders[idx],
      status: patch.status ?? state.orders[idx].status,
      adminNotes:
        patch.adminNotes !== undefined ? patch.adminNotes : state.orders[idx].adminNotes,
      updatedAt: now,
    };
    return state.orders[idx];
  });
}

export async function listReviews(approvedOnly = false): Promise<CustomerReview[]> {
  const { backend } = getStorageMeta();
  let all: CustomerReview[] = [];
  if (backend === 'postgres') {
    all = await pgListReviews();
  } else if (backend === 'kv') {
    all = await kvGetReviews();
    all.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } else {
    const state = await readFileDb();
    all = [...(state.reviews || [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  return approvedOnly ? all.filter((r) => r.approved) : all;
}

export async function createReview(review: CustomerReview): Promise<CustomerReview> {
  const { backend } = getStorageMeta();
  if (backend === 'postgres') return pgSaveReview(review);
  if (backend === 'kv') {
    const reviews = await kvGetReviews();
    reviews.unshift(review);
    await kvSaveReviews(reviews);
    return review;
  }
  return mutateFileDb((state) => {
    if (!Array.isArray(state.reviews)) state.reviews = [];
    state.reviews.unshift(review);
    return review;
  });
}

export async function updateReview(
  id: string,
  patch: { approved?: boolean }
): Promise<CustomerReview | null> {
  const { backend } = getStorageMeta();
  if (backend === 'postgres') {
    const all = await pgListReviews();
    const found = all.find((r) => r.id === id);
    if (!found) return null;
    const next: CustomerReview = {
      ...found,
      approved: patch.approved !== undefined ? patch.approved : found.approved,
    };
    return pgSaveReview(next);
  }
  if (backend === 'kv') {
    const reviews = await kvGetReviews();
    const idx = reviews.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    reviews[idx] = {
      ...reviews[idx],
      approved: patch.approved !== undefined ? patch.approved : reviews[idx].approved,
    };
    await kvSaveReviews(reviews);
    return reviews[idx];
  }
  return mutateFileDb((state) => {
    if (!Array.isArray(state.reviews)) state.reviews = [];
    const idx = state.reviews.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    state.reviews[idx] = {
      ...state.reviews[idx],
      approved: patch.approved !== undefined ? patch.approved : state.reviews[idx].approved,
    };
    return state.reviews[idx];
  });
}

export async function deleteReview(id: string): Promise<boolean> {
  const { backend } = getStorageMeta();
  if (backend === 'postgres') return pgDeleteReview(id);
  if (backend === 'kv') {
    const reviews = await kvGetReviews();
    const next = reviews.filter((r) => r.id !== id);
    if (next.length === reviews.length) return false;
    await kvSaveReviews(next);
    return true;
  }
  return mutateFileDb((state) => {
    if (!Array.isArray(state.reviews)) return false;
    const before = state.reviews.length;
    state.reviews = state.reviews.filter((r) => r.id !== id);
    return state.reviews.length < before;
  });
}

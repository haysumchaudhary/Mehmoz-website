import type { BusinessSettings, MenuItem, Order, OrderStatus } from '../types';
import { mutateFileDb, readFileDb } from './file';
import {
  kvGetMenu,
  kvGetOrders,
  kvGetSettings,
  kvSaveMenu,
  kvSaveOrders,
  kvSaveSettings,
} from './kv';
import {
  pgDeleteMenuItem,
  pgGetOrder,
  pgGetSettings,
  pgListMenuItems,
  pgListOrders,
  pgSaveMenuItems,
  pgSaveOrder,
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

export async function getSettings(): Promise<BusinessSettings> {
  const { backend } = getStorageMeta();
  if (backend === 'postgres') return pgGetSettings();
  if (backend === 'kv') return kvGetSettings();
  const state = await readFileDb();
  return state.settings;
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
    const current = await pgGetSettings();
    return pgSaveSettings(applyPatch(current));
  }
  if (backend === 'kv') {
    const current = await kvGetSettings();
    return kvSaveSettings(applyPatch(current));
  }
  return mutateFileDb((state) => {
    state.settings = applyPatch(state.settings);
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

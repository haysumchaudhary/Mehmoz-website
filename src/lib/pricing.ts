import type { BusinessSettings, FulfilmentType, MenuItem, OrderItem } from './types';

export function toFiniteNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

export function formatPKR(amount: number, currency = 'PKR'): string {
  const rounded = Math.round(Number.isFinite(amount) ? amount : 0);
  return `${currency} ${rounded.toLocaleString('en-PK')}`;
}

export function normalizeMenuImagePath(image: string | undefined | null): string {
  if (!image) return '';
  const trimmed = image.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }
  return `/${trimmed.replace(/^\.\//, '')}`;
}

export function resolveItemUnitPrice(item: MenuItem, selectedVariant: string | null | undefined): number {
  if (selectedVariant && Array.isArray(item.variants) && item.variants.length > 0) {
    const matched = item.variants.find(
      (v) => v.name.trim().toLowerCase() === selectedVariant.trim().toLowerCase()
    );
    if (matched) {
      return Number(matched.price);
    }
  }
  return Number(item.price);
}

export function calculateDeliveryFee(
  subtotal: number,
  fulfilmentType: FulfilmentType,
  settings: BusinessSettings
): number | null {
  if (fulfilmentType === 'pickup') {
    return 0;
  }

  switch (settings.deliveryFeePolicy) {
    case 'FREE':
      return 0;
    case 'FLAT': {
      const flat = toFiniteNumber(settings.flatDeliveryFee);
      return flat !== null ? Math.max(0, flat) : null;
    }
    case 'THRESHOLD': {
      const flat = Math.max(0, toFiniteNumber(settings.flatDeliveryFee) ?? 0);
      const threshold = toFiniteNumber(settings.freeDeliveryAbove);
      if (threshold !== null && subtotal >= threshold) {
        return 0;
      }
      return flat;
    }
    case 'NEEDS_CONFIRMATION':
    default:
      return null;
  }
}

export function buildOrderItemsAndTotals(
  requestedItems: Array<{ menuItemId: string; quantity: number; selectedVariant?: string | null }>,
  menu: MenuItem[],
  fulfilmentType: FulfilmentType,
  settings: BusinessSettings
): {
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number | null;
  total: number;
  errors: string[];
} {
  const menuMap = new Map(menu.map((m) => [m.id, m]));
  const items: OrderItem[] = [];
  const errors: string[] = [];

  for (const req of requestedItems) {
    const menuItem = menuMap.get(req.menuItemId);
    if (!menuItem) {
      errors.push(`Menu item "${req.menuItemId}" was not found.`);
      continue;
    }
    if (!menuItem.available) {
      errors.push(`"${menuItem.name}" is currently unavailable.`);
      continue;
    }

    const variantName = req.selectedVariant?.trim() || null;
    if (menuItem.variants.length > 0 && variantName) {
      const valid = menuItem.variants.some(
        (v) => v.name.toLowerCase() === variantName.toLowerCase()
      );
      if (!valid) {
        errors.push(`Invalid option "${variantName}" for "${menuItem.name}".`);
        continue;
      }
    }

    const unitPrice = resolveItemUnitPrice(menuItem, variantName);
    const lineTotal = Math.round(unitPrice * req.quantity * 100) / 100;

    items.push({
      menuItemId: menuItem.id,
      itemNameSnapshot: menuItem.name,
      unitPriceSnapshot: unitPrice,
      quantity: req.quantity,
      selectedVariant: variantName,
      lineTotal,
    });
  }

  const subtotal = Math.round(items.reduce((sum, item) => sum + item.lineTotal, 0) * 100) / 100;

  const minOrder = toFiniteNumber(settings.minimumOrder);
  if (errors.length === 0 && minOrder !== null && minOrder > 0 && subtotal < minOrder) {
    errors.push(
      `Minimum order amount is ${formatPKR(minOrder, settings.currency)}.`
    );
  }

  const deliveryFee = calculateDeliveryFee(subtotal, fulfilmentType, settings);
  const total = Math.round((subtotal + (deliveryFee ?? 0)) * 100) / 100;

  return { items, subtotal, deliveryFee, total, errors };
}

export function computeEstimatedReadyAt(createdAtIso: string, minutes = 30): string {
  const createdMs = new Date(createdAtIso).getTime();
  const safeMinutes = Number.isFinite(minutes) && minutes > 0 ? minutes : 30;
  return new Date(createdMs + safeMinutes * 60 * 1000).toISOString();
}

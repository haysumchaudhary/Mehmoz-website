import type { MenuItem, MenuItemVariant, Order } from './types';

export const MENU_CSV_HEADERS = [
  'id',
  'name',
  'category',
  'description',
  'price',
  'currency',
  'unit',
  'image',
  'available',
  'pre_order_required',
  'pre_order_notice',
  'variants',
  'tags',
] as const;

export function parseCsvRows(rawCsv: string): string[][] {
  const text = rawCsv.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((r) => r.some((cell) => cell.trim() !== ''));
}

function parseBool(value: string | undefined, defaultValue: boolean): boolean {
  if (!value || !value.trim()) return defaultValue;
  const v = value.trim().toLowerCase();
  if (['true', '1', 'yes', 'y', 'available'].includes(v)) return true;
  if (['false', '0', 'no', 'n', 'unavailable'].includes(v)) return false;
  return defaultValue;
}

export function parseVariantsField(raw: string | undefined): MenuItemVariant[] {
  const value = (raw || '').trim();
  if (!value) return [];

  if (value.startsWith('[')) {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed
          .map((entry) => ({
            name: String(entry?.name ?? '').trim(),
            price: Number(entry?.price ?? 0),
          }))
          .filter((v) => v.name.length > 0 && Number.isFinite(v.price) && v.price >= 0);
      }
    } catch {
      // fall through to shorthand parser
    }
  }

  // Supports pipe-delimited shorthand: "Half:450|Full:850"
  return value
    .split('|')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const sepIdx = part.lastIndexOf(':');
      if (sepIdx === -1) return null;
      const name = part.slice(0, sepIdx).trim();
      const price = Number(part.slice(sepIdx + 1).trim());
      if (!name || !Number.isFinite(price) || price < 0) return null;
      return { name, price };
    })
    .filter((v): v is MenuItemVariant => v !== null);
}

export function parseTagsField(raw: string | undefined): string[] {
  const value = (raw || '').trim();
  if (!value) return [];

  if (value.startsWith('[')) {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed.map((t) => String(t).trim()).filter(Boolean);
      }
    } catch {
      // fall through
    }
  }

  return value
    .split(/[|;,]/)
    .map((t) => t.trim())
    .filter(Boolean);
}

function slugifyId(name: string, index: number): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `item-${index + 1}`;
}

export interface CsvImportResult {
  items: MenuItem[];
  errors: Array<{ row: number; message: string }>;
}

export function parseMenuCsv(rawCsv: string, defaultCurrency = 'PKR'): CsvImportResult {
  const rows = parseCsvRows(rawCsv);
  if (rows.length === 0) {
    return { items: [], errors: [{ row: 1, message: 'CSV file is empty.' }] };
  }

  const headerRow = rows[0].map((h) => h.trim().toLowerCase());
  const nameIdx = headerRow.indexOf('name');
  const priceIdx = headerRow.indexOf('price');

  if (nameIdx === -1 || priceIdx === -1) {
    return {
      items: [],
      errors: [
        {
          row: 1,
          message:
            'Missing required columns. CSV header must include at least "name" and "price" (matching menu_items_template.csv).',
        },
      ],
    };
  }

  const colIndex = (col: string) => headerRow.indexOf(col);
  const now = new Date().toISOString();
  const items: MenuItem[] = [];
  const errors: Array<{ row: number; message: string }> = [];
  const seenIds = new Set<string>();

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const rowNum = i + 1;
    const get = (col: string) => {
      const idx = colIndex(col);
      return idx >= 0 && idx < r.length ? r[idx].trim() : '';
    };

    const name = get('name');
    if (!name) {
      errors.push({ row: rowNum, message: 'Item name is required.' });
      continue;
    }

    const rawPrice = get('price').replace(/,/g, '');
    const price = Number(rawPrice);
    if (!rawPrice || !Number.isFinite(price) || price < 0) {
      errors.push({ row: rowNum, message: `Invalid price "${get('price')}" for "${name}".` });
      continue;
    }

    let id = get('id') || slugifyId(name, i);
    if (seenIds.has(id)) {
      id = `${id}-${rowNum}`;
    }
    seenIds.add(id);

    const ratingRaw = Number(get('rating'));
    const reviewCountRaw = Number(get('review_count'));

    items.push({
      id,
      name,
      nameUr: get('name_ur') || undefined,
      subtitle: get('subtitle') || undefined,
      category: get('category') || 'Homemade Specials',
      description: get('description'),
      descriptionUr: get('description_ur') || undefined,
      price,
      currency: get('currency') || defaultCurrency,
      unit: get('unit') || 'per serving',
      image: get('image'),
      available: parseBool(get('available'), true),
      preOrderRequired: parseBool(get('pre_order_required'), false),
      preOrderNotice: get('pre_order_notice'),
      variants: parseVariantsField(get('variants')),
      tags: parseTagsField(get('tags')),
      rating: Number.isFinite(ratingRaw) && ratingRaw >= 1 && ratingRaw <= 5 ? ratingRaw : undefined,
      reviewCount:
        Number.isFinite(reviewCountRaw) && reviewCountRaw >= 0 ? Math.round(reviewCountRaw) : undefined,
      updatedAt: now,
    });
  }

  return { items, errors };
}

export function sanitizeCsvCell(value: string | number | boolean | null | undefined): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function serializeMenuToCsv(items: MenuItem[]): string {
  const lines: string[] = [MENU_CSV_HEADERS.join(',')];
  for (const item of items) {
    const row = [
      item.id,
      item.name,
      item.category,
      item.description,
      item.price,
      item.currency,
      item.unit,
      item.image,
      item.available,
      item.preOrderRequired,
      item.preOrderNotice,
      item.variants.length > 0 ? JSON.stringify(item.variants) : '',
      item.tags.length > 0 ? item.tags.join('|') : '',
    ];
    lines.push(row.map(sanitizeCsvCell).join(','));
  }
  return lines.join('\r\n');
}

export function serializeOrdersToCsv(orders: Order[]): string {
  const headers = [
    'order_id',
    'created_at',
    'status',
    'fulfilment_type',
    'estimated_delivery_minutes',
    'customer_name',
    'customer_phone',
    'delivery_area',
    'delivery_address',
    'preferred_time',
    'items_summary',
    'subtotal_pkr',
    'delivery_fee_pkr',
    'total_pkr',
    'notes',
    'admin_notes',
  ];

  const lines: string[] = [headers.join(',')];
  for (const order of orders) {
    const itemsSummary = order.items
      .map(
        (it) =>
          `${it.quantity}x ${it.itemNameSnapshot}${it.selectedVariant ? ` (${it.selectedVariant})` : ''} @ ${it.unitPriceSnapshot}`
      )
      .join(' | ');

    const row = [
      order.id,
      order.createdAt,
      order.status,
      order.fulfilmentType,
      order.estimatedDeliveryMinutes,
      order.customerName,
      order.customerPhone,
      order.deliveryArea || '',
      order.deliveryAddress,
      order.preferredTime || '',
      itemsSummary,
      order.subtotal,
      order.deliveryFee ?? 'NEEDS_CONFIRMATION',
      order.total,
      order.notes,
      order.adminNotes || '',
    ];
    lines.push(row.map(sanitizeCsvCell).join(','));
  }

  return lines.join('\r\n');
}

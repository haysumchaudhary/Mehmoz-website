import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { parseMenuCsv } from '@/lib/csv';
import { getSettings, importMenuItems } from '@/lib/db';
import type { MenuItem } from '@/lib/types';
import { menuItemInputSchema } from '@/lib/validation';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  let body: {
    csv?: string;
    items?: unknown[];
    mode?: 'merge' | 'replace';
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const mode = body.mode === 'replace' ? 'replace' : 'merge';
  const settings = await getSettings();

  let parsedItems: MenuItem[] = [];
  if (typeof body.csv === 'string') {
    const result = parseMenuCsv(body.csv, settings.currency || 'PKR');
    if (result.errors.length > 0 && result.items.length === 0) {
      return NextResponse.json(
        {
          error: result.errors[0].message,
          errors: result.errors,
        },
        { status: 400 }
      );
    }
    if (result.errors.length > 0) {
      return NextResponse.json(
        {
          error: `Found ${result.errors.length} invalid row(s) in CSV. Fix and re-upload.`,
          errors: result.errors,
        },
        { status: 400 }
      );
    }
    parsedItems = result.items;
  } else if (Array.isArray(body.items)) {
    const now = new Date().toISOString();
    for (let i = 0; i < body.items.length; i++) {
      const checked = menuItemInputSchema.safeParse(body.items[i]);
      if (!checked.success) {
        return NextResponse.json(
          { error: `Item #${i + 1}: ${checked.error.issues[0]?.message || 'Invalid item'}` },
          { status: 400 }
        );
      }
      const d = checked.data;
      parsedItems.push({
        id: d.id || `item-${i + 1}-${Date.now()}`,
        name: d.name,
        nameUr: d.nameUr,
        subtitle: d.subtitle,
        category: d.category,
        description: d.description,
        descriptionUr: d.descriptionUr,
        price: d.price,
        currency: d.currency,
        unit: d.unit,
        image: d.image,
        available: d.available,
        preOrderRequired: d.preOrderRequired,
        preOrderNotice: d.preOrderNotice,
        variants: d.variants,
        tags: d.tags,
        rating: d.rating,
        reviewCount: d.reviewCount,
        updatedAt: now,
      });
    }
  } else {
    return NextResponse.json(
      { error: 'Provide either "csv" text or an "items" array.' },
      { status: 400 }
    );
  }

  if (parsedItems.length === 0) {
    return NextResponse.json({ error: 'No menu items found to import.' }, { status: 400 });
  }

  const saved = await importMenuItems(parsedItems, mode);
  return NextResponse.json({
    importedCount: parsedItems.length,
    totalMenuCount: saved.length,
    items: saved,
  });
}

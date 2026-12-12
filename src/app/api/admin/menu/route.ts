import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { listMenuItems, upsertMenuItem } from '@/lib/db';
import type { MenuItem } from '@/lib/types';
import { menuItemInputSchema } from '@/lib/validation';

export const dynamic = 'force-dynamic';

function makeId(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${slug || 'item'}-${suffix}`;
}

export async function GET(req: NextRequest) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  const items = await listMenuItems();
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = menuItemInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid menu item payload.' },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const item: MenuItem = {
    id: data.id || makeId(data.name),
    name: data.name,
    nameUr: data.nameUr || undefined,
    subtitle: data.subtitle || undefined,
    category: data.category,
    description: data.description,
    descriptionUr: data.descriptionUr || undefined,
    price: data.price,
    currency: data.currency,
    unit: data.unit,
    image: data.image,
    available: data.available,
    preOrderRequired: data.preOrderRequired,
    preOrderNotice: data.preOrderNotice,
    variants: data.variants,
    tags: data.tags,
    rating: data.rating,
    reviewCount: data.reviewCount,
    updatedAt: new Date().toISOString(),
  };

  const saved = await upsertMenuItem(item);
  return NextResponse.json({ item: saved }, { status: 201 });
}

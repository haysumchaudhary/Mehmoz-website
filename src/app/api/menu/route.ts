import { NextRequest, NextResponse } from 'next/server';
import { listMenuItems } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category')?.trim().toLowerCase() || '';
  const search = searchParams.get('search')?.trim().toLowerCase() || '';
  const availableOnly = searchParams.get('availableOnly') === 'true';

  const allItems = await listMenuItems();
  const filtered = allItems.filter((item) => {
    if (availableOnly && !item.available) return false;
    if (category && category !== 'all' && item.category.toLowerCase() !== category) return false;
    if (search) {
      const hay = [
        item.name,
        item.nameUr || '',
        item.category,
        item.description,
        item.descriptionUr || '',
        ...item.tags,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });

  const categories = Array.from(new Set(allItems.map((i) => i.category))).filter(Boolean);
  return NextResponse.json({ items: filtered, categories });
}

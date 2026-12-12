import { NextResponse } from 'next/server';
import { getSettings, listMenuItems, listReviews } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const [business, allMenu, reviews] = await Promise.all([
    getSettings(),
    listMenuItems(),
    listReviews(true),
  ]);
  const categories = Array.from(new Set(allMenu.map((item) => item.category))).filter(Boolean);

  return NextResponse.json({
    business,
    menu: allMenu,
    categories,
    reviews,
  });
}

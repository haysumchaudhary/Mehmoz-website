import { NextResponse } from 'next/server';
import { getSettings, listMenuItems } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const [business, allMenu] = await Promise.all([getSettings(), listMenuItems()]);
  const categories = Array.from(new Set(allMenu.map((item) => item.category))).filter(Boolean);

  return NextResponse.json({
    business,
    menu: allMenu,
    categories,
  });
}

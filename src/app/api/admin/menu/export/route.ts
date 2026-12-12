import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { serializeMenuToCsv } from '@/lib/csv';
import { listMenuItems } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  const items = await listMenuItems();
  const csv = serializeMenuToCsv(items);

  return new NextResponse(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="mehmoz-menu-catalogue.csv"',
    },
  });
}

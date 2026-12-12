import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { serializeOrdersToCsv } from '@/lib/csv';
import { listOrders } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  const orders = await listOrders();
  const csv = serializeOrdersToCsv(orders);

  return new NextResponse(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="mehmoz-orders-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}

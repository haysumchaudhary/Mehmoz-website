import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { listOrders } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status')?.trim().toLowerCase() || '';
  const search = searchParams.get('search')?.trim().toLowerCase() || '';

  const orders = await listOrders();
  const filtered = orders.filter((order) => {
    if (status && status !== 'all' && order.status.toLowerCase() !== status) return false;
    if (search) {
      const hay = [
        order.id,
        order.customerName,
        order.customerPhone,
        order.deliveryAddress,
        order.deliveryArea || '',
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });

  return NextResponse.json({ orders: filtered });
}

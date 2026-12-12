import { NextRequest, NextResponse } from 'next/server';
import { isRequestAdmin, verifyTrackingToken } from '@/lib/auth';
import { getOrder } from '@/lib/db';
import { toPublicOrderView } from '@/lib/orders';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const order = await getOrder(id);
  if (!order) {
    return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  }

  const isAdmin = await isRequestAdmin(req);
  if (isAdmin) {
    return NextResponse.json({ order: toPublicOrderView(order), fullOrder: order });
  }

  const { searchParams } = new URL(req.url);
  const token = searchParams.get('token') || req.headers.get('x-order-token');
  if (!verifyTrackingToken(token, order.trackingToken)) {
    return NextResponse.json(
      { error: 'Order tracking token missing or invalid.' },
      { status: 403 }
    );
  }

  return NextResponse.json({ order: toPublicOrderView(order) });
}

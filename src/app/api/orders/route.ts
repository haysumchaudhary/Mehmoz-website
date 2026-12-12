import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { generateTrackingToken } from '@/lib/auth';
import { createOrder, getSettings, listMenuItems } from '@/lib/db';
import { toPublicOrderView } from '@/lib/orders';
import { buildOrderItemsAndTotals, computeEstimatedReadyAt } from '@/lib/pricing';
import type { Order } from '@/lib/types';
import { createOrderSchema } from '@/lib/validation';

export const dynamic = 'force-dynamic';

function makeOrderId(now: Date): string {
  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');
  const rand = crypto.randomInt(1000, 9999);
  return `MHZ-${yyyy}${mm}${dd}-${rand}`;
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || 'Invalid checkout input.',
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const [settings, menu] = await Promise.all([getSettings(), listMenuItems()]);

  if (input.fulfilmentType === 'delivery' && !settings.deliveryAvailable) {
    return NextResponse.json(
      { error: 'Delivery is currently paused. Please choose Takeaway / Pickup.' },
      { status: 400 }
    );
  }
  if (input.fulfilmentType === 'pickup' && !settings.pickupAvailable) {
    return NextResponse.json(
      { error: 'Takeaway / Pickup is currently paused. Please choose Delivery.' },
      { status: 400 }
    );
  }

  const calc = buildOrderItemsAndTotals(input.items, menu, input.fulfilmentType, settings);
  if (calc.errors.length > 0) {
    return NextResponse.json({ error: calc.errors[0], errors: calc.errors }, { status: 400 });
  }

  const now = new Date();
  const createdAt = now.toISOString();
  const estimatedDeliveryMinutes = settings.estimatedDeliveryMinutes || 30;
  const trackingToken = generateTrackingToken();

  const order: Order = {
    id: makeOrderId(now),
    trackingToken,
    createdAt,
    updatedAt: createdAt,
    customerName: input.customerName,
    customerPhone: input.customerPhone,
    fulfilmentType: input.fulfilmentType,
    deliveryArea: input.deliveryArea?.trim() || undefined,
    deliveryAddress:
      input.fulfilmentType === 'pickup'
        ? 'Pickup at MEHMOZ, 130-F1, LDA Avenue One, Lahore'
        : input.deliveryAddress.trim(),
    preferredTime: input.preferredTime?.trim() || undefined,
    items: calc.items,
    subtotal: calc.subtotal,
    deliveryFee: calc.deliveryFee,
    total: calc.total,
    currency: settings.currency || 'PKR',
    estimatedDeliveryMinutes,
    estimatedReadyAt: computeEstimatedReadyAt(createdAt, estimatedDeliveryMinutes),
    notes: input.notes,
    status: 'pending',
  };

  await createOrder(order);

  return NextResponse.json(
    {
      order: toPublicOrderView(order),
      trackingToken,
    },
    { status: 201 }
  );
}

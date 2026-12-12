import { toPublicOrderView } from '@/lib/orders';
import { OrderConfirmationClient } from '@/components/OrderConfirmationClient';
import { verifyTrackingToken } from '@/lib/auth';
import { getOrder, getSettings } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function OrderStatusPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const [{ id }, sp, business] = await Promise.all([params, searchParams, getSettings()]);
  const token = sp.token || '';
  const order = await getOrder(id);
  const authorizedOrder =
    order && token && verifyTrackingToken(token, order.trackingToken)
      ? toPublicOrderView(order)
      : null;

  return (
    <OrderConfirmationClient
      orderId={id}
      initialToken={token}
      business={business}
      initialOrder={authorizedOrder}
    />
  );
}

import { formatPKR } from './pricing';
import type { BusinessSettings, Order, PublicOrderView } from './types';

export function buildWhatsAppOrderMessage(
  order: Pick<
    PublicOrderView | Order,
    | 'id'
    | 'customerName'
    | 'fulfilmentType'
    | 'deliveryArea'
    | 'preferredTime'
    | 'items'
    | 'subtotal'
    | 'deliveryFee'
    | 'total'
    | 'currency'
    | 'estimatedDeliveryMinutes'
    | 'notes'
  > & { deliveryAddress?: string },
  business: BusinessSettings
): string {
  const lines: string[] = [
    `*${business.name} — New Order Request*`,
    `Order Ref: *${order.id}*`,
    `Status: Pending confirmation`,
    `Fulfilment: ${order.fulfilmentType === 'delivery' ? 'Delivery' : 'Takeaway / Pickup'}`,
    `Estimated Time: ~${order.estimatedDeliveryMinutes} minutes`,
    '',
    `Customer: ${order.customerName}`,
  ];

  if (order.fulfilmentType === 'delivery' && order.deliveryAddress) {
    lines.push(
      `Address: ${order.deliveryAddress}${order.deliveryArea ? ` (${order.deliveryArea})` : ''}`
    );
  }
  if (order.preferredTime) {
    lines.push(`Preferred Time: ${order.preferredTime}`);
  }

  lines.push('', '*Items:*');
  for (const item of order.items) {
    const variant = item.selectedVariant ? ` (${item.selectedVariant})` : '';
    lines.push(
      `- ${item.quantity}x ${item.itemNameSnapshot}${variant} — ${formatPKR(item.lineTotal, order.currency)}`
    );
  }

  lines.push('', `Subtotal: ${formatPKR(order.subtotal, order.currency)}`);
  if (order.fulfilmentType === 'delivery') {
    lines.push(
      order.deliveryFee === null
        ? 'Delivery Fee: To be confirmed'
        : `Delivery Fee: ${formatPKR(order.deliveryFee, order.currency)}`
    );
  }
  lines.push(`*Total: ${formatPKR(order.total, order.currency)}*`);

  if (order.notes) {
    lines.push('', `Notes: ${order.notes}`);
  }

  lines.push('', 'Please confirm availability, final total, and preparation time. Thank you!');
  return lines.join('\n');
}

export function buildWhatsAppOrderUrl(
  order: Parameters<typeof buildWhatsAppOrderMessage>[0],
  business: BusinessSettings
): string {
  const num = business.whatsappNumber.replace(/[^0-9]/g, '');
  const text = encodeURIComponent(buildWhatsAppOrderMessage(order, business));
  return `https://wa.me/${num}?text=${text}`;
}

export function buildWhatsAppDirectUrl(business: BusinessSettings, customMessage?: string): string {
  const num = business.whatsappNumber.replace(/[^0-9]/g, '');
  if (!customMessage) {
    return business.whatsappChatUrl || `https://wa.me/${num}`;
  }
  return `https://wa.me/${num}?text=${encodeURIComponent(customMessage)}`;
}

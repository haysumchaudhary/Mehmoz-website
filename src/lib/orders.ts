import { maskPhoneNumber } from './auth';
import type { Order, PublicOrderView } from './types';

export function toPublicOrderView(order: Order): PublicOrderView {
  return {
    id: order.id,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    customerName: order.customerName,
    customerPhoneMasked: maskPhoneNumber(order.customerPhone),
    fulfilmentType: order.fulfilmentType,
    deliveryArea: order.deliveryArea,
    deliveryAddressSummary:
      order.fulfilmentType === 'pickup'
        ? 'Pickup at MEHMOZ, 130-F1, LDA Avenue One, Lahore'
        : order.deliveryArea || 'Delivery address recorded',
    preferredTime: order.preferredTime,
    items: order.items,
    subtotal: order.subtotal,
    deliveryFee: order.deliveryFee,
    total: order.total,
    currency: order.currency,
    estimatedDeliveryMinutes: order.estimatedDeliveryMinutes,
    estimatedReadyAt: order.estimatedReadyAt,
    notes: order.notes,
    status: order.status,
  };
}

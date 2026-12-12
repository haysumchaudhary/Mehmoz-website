import starterData from '../../data/mehmoz_business_data.json';
import type { BusinessSettings, DatabaseState, DeliveryFeePolicy, MenuItem } from './types';

function asPolicy(raw: string | undefined): DeliveryFeePolicy {
  if (raw === 'FREE' || raw === 'FLAT' || raw === 'THRESHOLD' || raw === 'NEEDS_CONFIRMATION') {
    return raw;
  }
  return 'NEEDS_CONFIRMATION';
}

export function createInitialSettings(): BusinessSettings {
  const b = starterData.business;
  const now = new Date().toISOString();

  return {
    name: b.name,
    displayName: b.display_name,
    tagline: b.tagline,
    description: b.description,
    logoPath: `/${b.logo.file.replace(/^\/+/, '')}`,
    addressFull: b.address.full,
    addressDisplay: '130-F1, LDA Avenue One, Lahore, Pakistan',
    area: b.address.area,
    city: b.address.city,
    province: b.address.province,
    country: b.address.country,
    mapUrl: b.address.map_url,
    addressStatus: b.address.status,
    phoneDisplay: b.contact.phone_display,
    phoneE164: b.contact.phone_e164,
    whatsappNumber: b.contact.whatsapp_number,
    whatsappChatUrl: b.contact.whatsapp_chat_url,
    whatsappCatalogueUrl: b.contact.whatsapp_catalogue_url,
    email: b.contact.email ?? '',
    instagramUrl: b.contact.instagram_url ?? '',
    facebookUrl: b.contact.facebook_url ?? '',
    deliveryAvailable: Boolean(b.service.delivery_available),
    pickupAvailable: Boolean(b.service.pickup_available),
    estimatedDeliveryMinutes: 30,
    deliveryAreas: Array.isArray(b.service.delivery_areas) ? [...b.service.delivery_areas] : [],
    deliveryFeePolicy: asPolicy(b.service.delivery_fee_policy),
    flatDeliveryFee: null,
    freeDeliveryAbove: null,
    minimumOrder: b.service.minimum_order ?? null,
    openingHours: Array.isArray(b.service.opening_hours) ? [...b.service.opening_hours] : [],
    serviceNotes: b.service.notes ?? '',
    customerNote: b.ordering.customer_note ?? '',
    orderConfirmationNote: b.ordering.order_confirmation ?? '',
    currency: b.brand.currency || 'PKR',
    primaryColour: b.brand.primary_colour || '#EF7A1B',
    secondaryColour: b.brand.secondary_colour || '#141312',
    googleRating: 4.7,
    googleReviewCount: 6,
    catalogueLastVerified: starterData.menu.last_verified ?? null,
    updatedAt: now,
  };
}

export function createInitialDatabaseState(): DatabaseState {
  // Intentionally keeps menu.items empty until owner uploads or adds verified items
  const items: MenuItem[] = Array.isArray(starterData.menu.items)
    ? (starterData.menu.items as MenuItem[])
    : [];

  return {
    settings: createInitialSettings(),
    menu: items,
    orders: [],
    reviews: [],
  };
}

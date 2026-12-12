import { z } from 'zod';

export const variantSchema = z.object({
  name: z.string().trim().min(1, 'Variant name required').max(60),
  price: z.number().finite().nonnegative('Variant price must be 0 or more'),
});

export const menuItemInputSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-zA-Z0-9_-]+$/, 'ID may only contain letters, numbers, dashes, and underscores')
    .optional(),
  name: z.string().trim().min(1, 'Item name is required').max(120),
  nameUr: z.string().trim().max(120).optional(),
  subtitle: z.string().trim().max(80).optional(),
  category: z.string().trim().min(1, 'Category is required').max(80),
  description: z.string().trim().max(600).default(''),
  descriptionUr: z.string().trim().max(600).optional(),
  price: z.number().finite().nonnegative('Price must be 0 or more'),
  currency: z.string().trim().min(1).max(10).default('PKR'),
  unit: z.string().trim().max(50).default('per serving'),
  image: z.string().trim().max(500000).default(''),
  available: z.boolean().default(true),
  preOrderRequired: z.boolean().default(false),
  preOrderNotice: z.string().trim().max(240).default(''),
  variants: z.array(variantSchema).max(20).default([]),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  rating: z.number().min(1).max(5).optional(),
  reviewCount: z.number().int().min(0).max(100000).optional(),
});

export const menuItemPatchSchema = menuItemInputSchema.partial();

export const bulkPriceUpdateSchema = z.object({
  updates: z
    .array(
      z.object({
        id: z.string().trim().min(1),
        price: z.number().finite().nonnegative().optional(),
        available: z.boolean().optional(),
      })
    )
    .min(1)
    .max(500),
});

export const createOrderSchema = z
  .object({
    customerName: z.string().trim().min(2, 'Please enter your full name').max(100),
    customerPhone: z
      .string()
      .trim()
      .min(7, 'Please enter a valid phone / WhatsApp number')
      .max(24)
      .regex(/^[+0-9\s()-]+$/, 'Phone number contains invalid characters'),
    fulfilmentType: z.enum(['delivery', 'pickup']),
    deliveryArea: z.string().trim().max(120).optional(),
    deliveryAddress: z.string().trim().max(350).default(''),
    preferredTime: z.string().trim().max(80).optional(),
    notes: z.string().trim().max(500).default(''),
    items: z
      .array(
        z.object({
          menuItemId: z.string().trim().min(1),
          quantity: z.number().int().min(1).max(50),
          selectedVariant: z.string().trim().max(60).nullable().optional(),
        })
      )
      .min(1, 'Cart cannot be empty')
      .max(50),
  })
  .superRefine((data, ctx) => {
    if (data.fulfilmentType === 'delivery' && data.deliveryAddress.trim().length < 5) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['deliveryAddress'],
        message: 'Please enter a complete delivery address for delivery orders.',
      });
    }
  });

export const orderStatusPatchSchema = z.object({
  status: z
    .enum([
      'pending',
      'confirmed',
      'preparing',
      'ready',
      'out_for_delivery',
      'completed',
      'cancelled',
    ])
    .optional(),
  adminNotes: z.string().trim().max(500).optional(),
});

export const businessSettingsPatchSchema = z.object({
  displayName: z.string().trim().min(2).max(120).optional(),
  tagline: z.string().trim().max(200).optional(),
  description: z.string().trim().max(600).optional(),
  addressDisplay: z.string().trim().min(2).max(200).optional(),
  mapUrl: z.string().trim().url().or(z.literal('')).optional(),
  phoneDisplay: z.string().trim().min(5).max(30).optional(),
  phoneE164: z.string().trim().min(5).max(30).optional(),
  whatsappNumber: z.string().trim().min(5).max(30).optional(),
  email: z.string().trim().email().or(z.literal('')).optional(),
  instagramUrl: z.string().trim().url().or(z.literal('')).optional(),
  facebookUrl: z.string().trim().url().or(z.literal('')).optional(),
  deliveryAvailable: z.boolean().optional(),
  pickupAvailable: z.boolean().optional(),
  estimatedDeliveryMinutes: z.number().int().min(5).max(240).optional(),
  deliveryAreas: z.array(z.string().trim().min(1).max(80)).max(100).optional(),
  deliveryFeePolicy: z.enum(['NEEDS_CONFIRMATION', 'FREE', 'FLAT', 'THRESHOLD']).optional(),
  flatDeliveryFee: z.number().finite().nonnegative().nullable().optional(),
  freeDeliveryAbove: z.number().finite().nonnegative().nullable().optional(),
  minimumOrder: z.number().finite().nonnegative().nullable().optional(),
  openingHours: z
    .array(
      z.object({
        day: z.string().trim().min(1).max(40),
        open: z.string().trim().max(20),
        close: z.string().trim().max(20),
        closed: z.boolean().optional(),
      })
    )
    .max(14)
    .optional(),
  serviceNotes: z.string().trim().max(400).optional(),
  customerNote: z.string().trim().max(400).optional(),
  orderConfirmationNote: z.string().trim().max(400).optional(),
  primaryColour: z.string().trim().max(40).optional(),
  secondaryColour: z.string().trim().max(40).optional(),
  googleRating: z.number().min(1).max(5).nullable().optional(),
  googleReviewCount: z.number().int().min(0).max(100000).nullable().optional(),
});

export const createReviewSchema = z.object({
  authorName: z.string().trim().min(2, 'Please enter your name').max(80),
  rating: z.number().int().min(1).max(5),
  dishName: z.string().trim().max(100).optional(),
  comment: z.string().trim().min(5, 'Please write a short review').max(600),
});

export const reviewPatchSchema = z.object({
  approved: z.boolean(),
});

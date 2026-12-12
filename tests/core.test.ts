import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  createAdminSessionToken,
  maskPhoneNumber,
  verifyAdminPassword,
  verifyAdminSessionToken,
} from '../src/lib/auth';
import { parseMenuCsv, serializeMenuToCsv, serializeOrdersToCsv } from '../src/lib/csv';
import { normalizeSettings } from '../src/lib/db';
import { readFileDb } from '../src/lib/db/file';
import { buildOrderItemsAndTotals, calculateDeliveryFee } from '../src/lib/pricing';
import { createInitialSettings } from '../src/lib/seed';
import type { MenuItem, Order } from '../src/lib/types';
import { createOrderSchema, createReviewSchema } from '../src/lib/validation';

test('seed settings preserve verified business data without invented details', () => {
  const settings = createInitialSettings();
  assert.equal(settings.name, 'MEHMOZ');
  assert.equal(settings.addressDisplay, '130-F1, LDA Avenue One, Lahore, Pakistan');
  assert.equal(settings.phoneDisplay, '0301 6128725');
  assert.equal(settings.whatsappNumber, '923016128725');
  assert.equal(settings.estimatedDeliveryMinutes, 30);
  assert.equal(settings.googleRating, 4.7);
  assert.equal(settings.googleReviewCount, 6);
  assert.equal(settings.deliveryFeePolicy, 'NEEDS_CONFIRMATION');
  assert.deepEqual(settings.deliveryAreas, []);
  assert.deepEqual(settings.openingHours, []);
});

test('CSV parser parses menu_items_template columns, variants, and tags', () => {
  const csv = [
    'id,name,category,description,price,currency,unit,image,available,pre_order_required,pre_order_notice,variants,tags',
    'chicken-karahi,Chicken Karahi,Main Course,"Fresh homemade karahi",1400,PKR,per kg,/assets/menu/karahi.jpg,true,false,,"Half:800|Full:1400",homemade|spicy',
  ].join('\n');

  const result = parseMenuCsv(csv);
  assert.equal(result.errors.length, 0);
  assert.equal(result.items.length, 1);
  assert.equal(result.items[0].id, 'chicken-karahi');
  assert.equal(result.items[0].price, 1400);
  assert.deepEqual(result.items[0].variants, [
    { name: 'Half', price: 800 },
    { name: 'Full', price: 1400 },
  ]);
  assert.deepEqual(result.items[0].tags, ['homemade', 'spicy']);

  const roundTrip = serializeMenuToCsv(result.items);
  assert.ok(roundTrip.includes('chicken-karahi'));
});

test('CSV export neutralizes spreadsheet formula injection', () => {
  const order: Order = {
    id: 'MHZ-20261212-1234',
    trackingToken: 'tok',
    createdAt: '2026-12-12T10:00:00.000Z',
    updatedAt: '2026-12-12T10:00:00.000Z',
    customerName: '=CMD()',
    customerPhone: '03016128725',
    fulfilmentType: 'delivery',
    deliveryAddress: '+SUM(A1)',
    items: [],
    subtotal: 500,
    deliveryFee: null,
    total: 500,
    currency: 'PKR',
    estimatedDeliveryMinutes: 30,
    estimatedReadyAt: '2026-12-12T10:30:00.000Z',
    notes: '@inject',
    status: 'pending',
  };
  const csv = serializeOrdersToCsv([order]);
  assert.ok(csv.includes("'=CMD()"));
  assert.ok(csv.includes("'+SUM(A1)"));
  assert.ok(csv.includes("'@inject"));
});

test('pricing computes authoritative server totals, variants, and delivery fees', () => {
  const settings = createInitialSettings();
  const item: MenuItem = {
    id: 'biryani',
    name: 'Homemade Biryani',
    category: 'Rice',
    description: '',
    price: 550,
    currency: 'PKR',
    unit: 'per plate',
    image: '',
    available: true,
    preOrderRequired: false,
    preOrderNotice: '',
    variants: [
      { name: 'Single', price: 550 },
      { name: 'Family', price: 1800 },
    ],
    tags: [],
    updatedAt: new Date().toISOString(),
  };

  const pendingFeeCalc = buildOrderItemsAndTotals(
    [{ menuItemId: 'biryani', quantity: 2, selectedVariant: 'Family' }],
    [item],
    'delivery',
    settings
  );
  assert.equal(pendingFeeCalc.errors.length, 0);
  assert.equal(pendingFeeCalc.subtotal, 3600);
  assert.equal(pendingFeeCalc.deliveryFee, null);
  assert.equal(pendingFeeCalc.total, 3600);

  const thresholdSettings = {
    ...settings,
    deliveryFeePolicy: 'THRESHOLD' as const,
    flatDeliveryFee: 150,
    freeDeliveryAbove: 2000,
  };
  assert.equal(calculateDeliveryFee(1500, 'delivery', thresholdSettings), 150);
  assert.equal(calculateDeliveryFee(2500, 'delivery', thresholdSettings), 0);
  assert.equal(calculateDeliveryFee(500, 'pickup', thresholdSettings), 0);
});

test('checkout validation requires delivery address only for delivery orders', () => {
  const missingAddr = createOrderSchema.safeParse({
    customerName: 'Ali Raza',
    customerPhone: '0301 6128725',
    fulfilmentType: 'delivery',
    deliveryAddress: '',
    items: [{ menuItemId: 'biryani', quantity: 1 }],
  });
  assert.equal(missingAddr.success, false);

  const pickupOk = createOrderSchema.safeParse({
    customerName: 'Ali Raza',
    customerPhone: '0301 6128725',
    fulfilmentType: 'pickup',
    deliveryAddress: '',
    items: [{ menuItemId: 'biryani', quantity: 1 }],
  });
  assert.equal(pickupOk.success, true);
});

test('admin auth tokens sign and verify cleanly and mask phone numbers', () => {
  process.env.ADMIN_PASSWORD = 'super-secret-mehmoz-pass';
  process.env.ADMIN_SESSION_SECRET = '0123456789abcdef0123456789abcdef';

  assert.equal(verifyAdminPassword('super-secret-mehmoz-pass'), true);
  assert.equal(verifyAdminPassword('wrong-password'), false);

  const token = createAdminSessionToken();
  assert.ok(token);
  assert.equal(verifyAdminSessionToken(token), true);
  assert.equal(verifyAdminSessionToken(`${token}tampered`), false);
  assert.equal(maskPhoneNumber('03016128725'), '*******8725');
});

test('review submission validates rating bounds and comment length', () => {
  assert.equal(
    createReviewSchema.safeParse({
      authorName: 'Zainab',
      rating: 5,
      dishName: 'Desi Chicken Karahi',
      comment: 'Fresh homemade taste and delivered within 30 minutes!',
    }).success,
    true
  );

  assert.equal(
    createReviewSchema.safeParse({
      authorName: 'Zainab',
      rating: 6,
      comment: 'Invalid rating',
    }).success,
    false
  );
});

test('concurrent readFileDb calls safely initialize fresh DB without EPERM race', async () => {
  const tmpFile = path.join(os.tmpdir(), `mehmoz-concurrent-test-${Date.now()}.json`);
  const prev = process.env.MEHMOZ_DATA_FILE;
  process.env.MEHMOZ_DATA_FILE = tmpFile;
  try {
    const [a, b, c] = await Promise.all([readFileDb(), readFileDb(), readFileDb()]);
    assert.equal(a.settings.name, 'MEHMOZ');
    assert.equal(b.settings.addressDisplay, '130-F1, LDA Avenue One, Lahore, Pakistan');
    assert.deepEqual(c.reviews, []);
  } finally {
    if (prev === undefined) delete process.env.MEHMOZ_DATA_FILE;
    else process.env.MEHMOZ_DATA_FILE = prev;
    await fs.rm(tmpFile, { force: true });
  }
});

test('normalizeSettings upgrades legacy DB payloads missing googleRating or new address', () => {
  const legacy = {
    name: 'MEHMOZ',
    addressDisplay: 'LDA Avenue One, Lahore, Pakistan',
    addressStatus: 'AREA_CONFIRMED_FULL_STREET_ADDRESS_NOT_PROVIDED',
  };
  const normalized = normalizeSettings(legacy);
  assert.equal(normalized.googleRating, 4.7);
  assert.equal(normalized.googleReviewCount, 6);
  assert.equal(normalized.addressDisplay, '130-F1, LDA Avenue One, Lahore, Pakistan');
  assert.deepEqual(normalized.deliveryAreas, []);
  assert.deepEqual(normalized.openingHours, []);

  // Explicit admin null stays null without becoming undefined
  const cleared = normalizeSettings({ googleRating: null, googleReviewCount: 0 });
  assert.equal(cleared.googleRating, null);
  assert.equal(cleared.googleReviewCount, 0);
});

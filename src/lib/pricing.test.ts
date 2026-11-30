import { describe, expect, it } from 'vitest';
import { calculateCartPricing } from './pricing';
import type { Beat, BulkDeal, Coupon, LicenseTier } from '@/types';

const nowIso = '2026-11-29T12:00:00.000Z';

function makeBeat(id: string, overrides?: Partial<Beat>): Beat {
  return {
    id,
    slug: `beat-${id}`,
    title: `Beat ${id}`,
    bpm: 140,
    musicalKey: 'Am',
    genre: 'Trap',
    mood: 'Dark',
    tags: ['trap'],
    durationSec: 180,
    coverUrl: '/demo-covers/1.svg',
    previewAudioUrl: '/demo-audio/1.wav',
    untaggedMp3Key: 'demo/1.mp3',
    wavKey: 'demo/1.wav',
    stemsZipKey: 'demo/1.zip',
    status: 'published',
    isFeatured: false,
    playsCount: 0,
    createdAt: nowIso,
    updatedAt: nowIso,
    ...overrides,
  };
}

function makeLicense(id: string, priceCents: number, isExclusive = false): LicenseTier {
  return {
    id,
    name: `Lic ${id}`,
    slug: id,
    description: '',
    priceCents,
    deliversMp3: true,
    deliversWav: true,
    deliversStems: false,
    isExclusive,
    features: [],
    sortOrder: 1,
    isActive: true,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

const mp3 = makeLicense('mp3', 7990);
const wav = makeLicense('wav', 14990);
const excl = makeLicense('excl', 149990, true);

const licensesById = {
  mp3,
  wav,
  excl,
};

const beatsById = {
  b1: makeBeat('b1'),
  b2: makeBeat('b2'),
  b3: makeBeat('b3'),
  b4: makeBeat('b4'),
  b5: makeBeat('b5'),
  b6: makeBeat('b6'),
  sold: makeBeat('sold', { status: 'exclusive_sold' }),
};

const buy2Get1: BulkDeal = {
  id: 'deal-2-1',
  name: 'Compre 2, Leve 1 Grátis',
  buyQuantity: 2,
  freeQuantity: 1,
  appliesToLicenseIds: ['mp3', 'wav'],
  isActive: true,
  createdAt: nowIso,
};

describe('calculateCartPricing', () => {
  it('applies Buy 2 Get 1 Free discounting the cheapest eligible item', () => {
    const result = calculateCartPricing({
      items: [
        { beatId: 'b1', licenseTierId: 'wav' }, // 14990
        { beatId: 'b2', licenseTierId: 'mp3' }, // 7990 -> free
        { beatId: 'b3', licenseTierId: 'wav' }, // 14990
      ],
      bulkDeals: [buy2Get1],
      coupon: null,
      beatsById,
      licensesById,
    });

    expect(result.subtotalCents).toBe(14990 + 7990 + 14990);
    expect(result.bulkDiscountCents).toBe(7990);
    expect(result.totalCents).toBe(29980);
    expect(result.appliedDealName).toBe('Compre 2, Leve 1 Grátis');
    expect(result.items[1].isFreeFromDeal).toBe(true);
    expect(result.items[0].isFreeFromDeal).toBe(false);
  });

  it('applies multiple bundles across 6 eligible items (2 free)', () => {
    const result = calculateCartPricing({
      items: [
        { beatId: 'b1', licenseTierId: 'wav' },
        { beatId: 'b2', licenseTierId: 'wav' },
        { beatId: 'b3', licenseTierId: 'mp3' }, // free 1
        { beatId: 'b4', licenseTierId: 'wav' },
        { beatId: 'b5', licenseTierId: 'mp3' }, // free 2
        { beatId: 'b6', licenseTierId: 'wav' },
      ],
      bulkDeals: [buy2Get1],
      coupon: null,
      beatsById,
      licensesById,
    });

    expect(result.bulkDiscountCents).toBe(7990 * 2);
    expect(result.totalCents).toBe(14990 * 4);
  });

  it('never includes exclusive licenses in bulk deals', () => {
    const result = calculateCartPricing({
      items: [
        { beatId: 'b1', licenseTierId: 'wav' },
        { beatId: 'b2', licenseTierId: 'wav' },
        { beatId: 'b3', licenseTierId: 'excl' },
      ],
      bulkDeals: [buy2Get1],
      coupon: null,
      beatsById,
      licensesById,
    });

    expect(result.bulkDiscountCents).toBe(0);
    expect(result.upsellHint?.remainingToUnlock).toBe(1);
  });

  it('combines bulk deal and percent coupon sequentially', () => {
    const coupon: Coupon = {
      id: 'c1',
      code: 'MUHIITZ10',
      discountType: 'percent',
      discountValue: 10,
      minOrderCents: 10000,
      maxUses: 100,
      usesCount: 0,
      expiresAt: null,
      isActive: true,
      createdAt: nowIso,
    };

    const result = calculateCartPricing({
      items: [
        { beatId: 'b1', licenseTierId: 'wav' },
        { beatId: 'b2', licenseTierId: 'wav' },
        { beatId: 'b3', licenseTierId: 'wav' },
      ],
      bulkDeals: [buy2Get1],
      coupon,
      beatsById,
      licensesById,
    });

    // After bulk: 2 * 14990 = 29980. 10% coupon = 2998. Total = 26982
    expect(result.bulkDiscountCents).toBe(14990);
    expect(result.couponDiscountCents).toBe(2998);
    expect(result.totalCents).toBe(26982);
    expect(result.appliedCouponCode).toBe('MUHIITZ10');
  });

  it('rejects expired, maxed-out, and below-min-order coupons', () => {
    const expired: Coupon = {
      id: 'c-exp',
      code: 'EXP',
      discountType: 'fixed',
      discountValue: 1000,
      minOrderCents: 0,
      maxUses: null,
      usesCount: 0,
      expiresAt: '2025-01-01T00:00:00.000Z',
      isActive: true,
      createdAt: nowIso,
    };

    const res1 = calculateCartPricing({
      items: [{ beatId: 'b1', licenseTierId: 'mp3' }],
      bulkDeals: [],
      coupon: expired,
      beatsById,
      licensesById,
      now: new Date('2026-11-29T12:00:00.000Z'),
    });
    expect(res1.couponDiscountCents).toBe(0);
    expect(res1.couponError).toContain('expirou');

    const minOrder: Coupon = {
      ...expired,
      code: 'MIN200',
      expiresAt: null,
      minOrderCents: 20000,
    };
    const res2 = calculateCartPricing({
      items: [{ beatId: 'b1', licenseTierId: 'mp3' }],
      bulkDeals: [],
      coupon: minOrder,
      beatsById,
      licensesById,
    });
    expect(res2.couponDiscountCents).toBe(0);
    expect(res2.couponError).toContain('mínimo');

    const maxed: Coupon = {
      ...expired,
      code: 'MAXED',
      expiresAt: null,
      maxUses: 5,
      usesCount: 5,
    };
    const res3 = calculateCartPricing({
      items: [{ beatId: 'b1', licenseTierId: 'mp3' }],
      bulkDeals: [],
      coupon: maxed,
      beatsById,
      licensesById,
    });
    expect(res3.couponDiscountCents).toBe(0);
    expect(res3.couponError).toContain('limite');
  });

  it('flags exclusive_sold beats as validation errors', () => {
    const result = calculateCartPricing({
      items: [{ beatId: 'sold', licenseTierId: 'mp3' }],
      bulkDeals: [],
      coupon: null,
      beatsById,
      licensesById,
    });

    expect(result.items).toHaveLength(0);
    expect(result.validationErrors[0]).toContain('exclusiva');
  });
});

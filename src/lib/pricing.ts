import type {
  Beat,
  BulkDeal,
  CartItemInput,
  Coupon,
  LicenseTier,
  PricedCartItem,
  PricingSummary,
  UpsellHint,
} from '@/types';

export interface CalculatePricingInput {
  items: CartItemInput[];
  bulkDeals: BulkDeal[];
  coupon: Coupon | null;
  beatsById: Record<string, Beat>;
  licensesById: Record<string, LicenseTier>;
  now?: Date;
}

export function resolveBeatLicensePriceCents(beat: Beat, license: LicenseTier): {
  priceCents: number;
  isEnabled: boolean;
} {
  const override = beat.overrides?.find((o) => o.licenseTierId === license.id);
  if (override) {
    return {
      priceCents: override.priceCents ?? license.priceCents,
      isEnabled: override.isEnabled,
    };
  }
  return {
    priceCents: license.priceCents,
    isEnabled: license.isActive,
  };
}

export function validateCouponForSubtotal(
  coupon: Coupon,
  subtotalAfterBulkCents: number,
  now: Date
): string | null {
  if (!coupon.isActive) {
    return 'Este cupom está inativo.';
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < now.getTime()) {
    return 'Este cupom expirou.';
  }
  if (coupon.maxUses !== null && coupon.usesCount >= coupon.maxUses) {
    return 'Este cupom atingiu o limite máximo de usos.';
  }
  if (subtotalAfterBulkCents < coupon.minOrderCents) {
    const minReais = (coupon.minOrderCents / 100).toFixed(2).replace('.', ',');
    return `Pedido mínimo de R$ ${minReais} para usar este cupom.`;
  }
  return null;
}

export function calculateCartPricing({
  items,
  bulkDeals,
  coupon,
  beatsById,
  licensesById,
  now = new Date(),
}: CalculatePricingInput): PricingSummary {
  const validationErrors: string[] = [];
  const pricedItems: PricedCartItem[] = [];
  const seenKeys = new Set<string>();

  for (const input of items) {
    const beat = beatsById[input.beatId];
    const license = licensesById[input.licenseTierId];

    if (!beat) {
      validationErrors.push(`Beat não encontrado (${input.beatId}).`);
      continue;
    }
    if (!license || !license.isActive) {
      validationErrors.push(`Licença indisponível para "${beat.title}".`);
      continue;
    }
    if (beat.status === 'exclusive_sold') {
      validationErrors.push(`"${beat.title}" já foi vendido com licença exclusiva.`);
      continue;
    }
    if (beat.status !== 'published') {
      validationErrors.push(`"${beat.title}" não está disponível para venda.`);
      continue;
    }

    const dedupeKey = `${beat.id}::${license.id}`;
    if (seenKeys.has(dedupeKey)) {
      validationErrors.push(`"${beat.title}" (${license.name}) está duplicado no carrinho.`);
      continue;
    }
    seenKeys.add(dedupeKey);

    const { priceCents, isEnabled } = resolveBeatLicensePriceCents(beat, license);
    if (!isEnabled) {
      validationErrors.push(`A licença "${license.name}" está desativada para "${beat.title}".`);
      continue;
    }

    pricedItems.push({
      beatId: beat.id,
      licenseTierId: license.id,
      beatTitle: beat.title,
      beatSlug: beat.slug,
      coverUrl: beat.coverUrl,
      licenseName: license.name,
      unitPriceCents: priceCents,
      isFreeFromDeal: false,
      isExclusive: license.isExclusive,
      deliversMp3: license.deliversMp3,
      deliversWav: license.deliversWav,
      deliversStems: license.deliversStems,
    });
  }

  const subtotalCents = pricedItems.reduce((acc, item) => acc + item.unitPriceCents, 0);

  // Pick the active bulk deal that yields the highest total discount
  let bestDealDiscount = 0;
  let bestDealName: string | null = null;
  let bestFreeIndices = new Set<number>();

  const activeDeals = bulkDeals.filter((d) => d.isActive && d.buyQuantity >= 1 && d.freeQuantity >= 1);

  for (const deal of activeDeals) {
    const eligibleIndices: number[] = [];
    pricedItems.forEach((item, idx) => {
      if (item.isExclusive) return;
      if (deal.appliesToLicenseIds.length === 0 || deal.appliesToLicenseIds.includes(item.licenseTierId)) {
        eligibleIndices.push(idx);
      }
    });

    const bundleSize = deal.buyQuantity + deal.freeQuantity;
    const bundleCount = Math.floor(eligibleIndices.length / bundleSize);
    if (bundleCount <= 0) continue;

    const freeSlots = bundleCount * deal.freeQuantity;
    // Discount the cheapest eligible items first (standard BeatStars behavior)
    const sortedByPriceAsc = [...eligibleIndices].sort(
      (a, b) => pricedItems[a].unitPriceCents - pricedItems[b].unitPriceCents
    );

    const candidateIndices = new Set(sortedByPriceAsc.slice(0, freeSlots));
    let candidateDiscount = 0;
    candidateIndices.forEach((idx) => {
      candidateDiscount += pricedItems[idx].unitPriceCents;
    });

    if (candidateDiscount > bestDealDiscount) {
      bestDealDiscount = candidateDiscount;
      bestDealName = deal.name;
      bestFreeIndices = candidateIndices;
    }
  }

  bestFreeIndices.forEach((idx) => {
    pricedItems[idx].isFreeFromDeal = true;
  });

  // Compute upsell hint for the first active deal not yet fully maximized
  let upsellHint: UpsellHint | null = null;
  if (activeDeals.length > 0 && pricedItems.length > 0) {
    for (const deal of activeDeals) {
      const eligibleCount = pricedItems.filter(
        (item) =>
          !item.isExclusive &&
          (deal.appliesToLicenseIds.length === 0 || deal.appliesToLicenseIds.includes(item.licenseTierId))
      ).length;
      if (eligibleCount === 0) continue;
      const bundleSize = deal.buyQuantity + deal.freeQuantity;
      const remainder = eligibleCount % bundleSize;
      if (remainder > 0 && remainder >= deal.buyQuantity) {
        const remainingToUnlock = bundleSize - remainder;
        const eligibleLicenseNames =
          deal.appliesToLicenseIds.length === 0
            ? ['qualquer licença não-exclusiva']
            : deal.appliesToLicenseIds
                .map((id) => licensesById[id]?.name)
                .filter((name): name is string => Boolean(name));
        upsellHint = {
          dealName: deal.name,
          remainingToUnlock,
          freeQuantity: deal.freeQuantity,
          eligibleLicenseNames,
        };
        break;
      }
      if (remainder > 0 && !upsellHint) {
        const remainingToUnlock = bundleSize - remainder;
        const eligibleLicenseNames =
          deal.appliesToLicenseIds.length === 0
            ? ['qualquer licença não-exclusiva']
            : deal.appliesToLicenseIds
                .map((id) => licensesById[id]?.name)
                .filter((name): name is string => Boolean(name));
        upsellHint = {
          dealName: deal.name,
          remainingToUnlock,
          freeQuantity: deal.freeQuantity,
          eligibleLicenseNames,
        };
      }
    }
  }

  const afterBulkCents = Math.max(0, subtotalCents - bestDealDiscount);

  let couponDiscountCents = 0;
  let appliedCouponCode: string | null = null;
  let couponError: string | null = null;

  if (coupon && afterBulkCents > 0) {
    const err = validateCouponForSubtotal(coupon, afterBulkCents, now);
    if (err) {
      couponError = err;
    } else {
      if (coupon.discountType === 'percent') {
        const pct = Math.min(100, Math.max(0, coupon.discountValue));
        couponDiscountCents = Math.round((afterBulkCents * pct) / 100);
      } else {
        couponDiscountCents = Math.min(afterBulkCents, Math.max(0, coupon.discountValue));
      }
      appliedCouponCode = coupon.code;
    }
  } else if (coupon && afterBulkCents === 0) {
    couponError = 'O subtotal já está zerado.';
  }

  const totalCents = Math.max(0, afterBulkCents - couponDiscountCents);

  return {
    items: pricedItems,
    subtotalCents,
    bulkDiscountCents: bestDealDiscount,
    appliedDealName: bestDealDiscount > 0 ? bestDealName : null,
    couponDiscountCents,
    appliedCouponCode,
    couponError,
    totalCents,
    upsellHint,
    validationErrors,
  };
}

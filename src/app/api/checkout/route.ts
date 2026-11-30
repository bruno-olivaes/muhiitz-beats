import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/auth/guard';
import { signReceiptToken } from '@/lib/auth/session';
import { isMercadoPagoConfigured } from '@/lib/env';
import {
  createOrder,
  getCouponByCode,
  listBeats,
  listBulkDeals,
  listLicenses,
  markOrderPaid,
  setOrderPreferenceId,
} from '@/lib/db';
import { calculateCartPricing } from '@/lib/pricing';
import { createMercadoPagoPreference } from '@/lib/payments/mercadopago';
import { handleApiError } from '@/lib/api-utils';

const checkoutSchema = z.object({
  buyerName: z.string().min(2, 'Informe seu nome.'),
  buyerEmail: z.string().email('E-mail inválido.'),
  buyerArtistName: z.string().optional().default(''),
  couponCode: z.string().optional().default(''),
  items: z
    .array(
      z.object({
        beatId: z.string().min(1),
        licenseTierId: z.string().min(1),
      })
    )
    .min(1, 'Seu carrinho está vazio.'),
});

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    const parsed = checkoutSchema.parse(await req.json());

    const [beats, licenses, bulkDeals, coupon] = await Promise.all([
      listBeats(false),
      listLicenses(true),
      listBulkDeals(true),
      parsed.couponCode ? getCouponByCode(parsed.couponCode) : Promise.resolve(null),
    ]);

    const beatsById = Object.fromEntries(beats.map((b) => [b.id, b]));
    const licensesById = Object.fromEntries(licenses.map((l) => [l.id, l]));

    const pricing = calculateCartPricing({
      items: parsed.items,
      bulkDeals,
      coupon,
      beatsById,
      licensesById,
    });

    if (pricing.validationErrors.length > 0 || pricing.items.length === 0) {
      return NextResponse.json(
        {
          error: pricing.validationErrors[0] || 'Carrinho inválido para checkout.',
        },
        { status: 400 }
      );
    }

    const order = await createOrder({
      userId: user?.id ?? null,
      buyerEmail: parsed.buyerEmail.trim().toLowerCase(),
      buyerName: parsed.buyerName.trim(),
      buyerArtistName: parsed.buyerArtistName.trim(),
      subtotalCents: pricing.subtotalCents,
      bulkDiscountCents: pricing.bulkDiscountCents,
      couponDiscountCents: pricing.couponDiscountCents,
      totalCents: pricing.totalCents,
      couponId: pricing.appliedCouponCode && coupon ? coupon.id : null,
      couponCode: pricing.appliedCouponCode || '',
      mpPaymentId: '',
      mpPreferenceId: '',
      paymentMethod: isMercadoPagoConfigured() ? 'mercadopago' : 'simulador_local',
      status: 'pending',
      paidAt: null,
      items: pricing.items.map((item) => ({
        beatId: item.beatId,
        licenseTierId: item.licenseTierId,
        beatTitle: item.beatTitle,
        beatSlug: item.beatSlug,
        licenseName: item.licenseName,
        unitPriceCents: item.unitPriceCents,
        isFreeFromDeal: item.isFreeFromDeal,
        isExclusive: item.isExclusive,
        deliversMp3: item.deliversMp3,
        deliversWav: item.deliversWav,
        deliversStems: item.deliversStems,
      })),
    });

    const receiptToken = signReceiptToken(order.id);

    // If total is R$ 0,00 (e.g. 100% coupon), mark paid immediately
    if (order.totalCents === 0) {
      await markOrderPaid(order.id, { paymentMethod: 'free_coupon' });
      return NextResponse.json({
        mode: 'direct',
        orderId: order.id,
        receiptToken,
        redirectUrl: `/checkout/sucesso?orderId=${order.id}&token=${receiptToken}`,
      });
    }

    if (isMercadoPagoConfigured()) {
      const pref = await createMercadoPagoPreference(order);
      await setOrderPreferenceId(order.id, pref.id);
      return NextResponse.json({
        mode: 'mercadopago',
        orderId: order.id,
        receiptToken,
        redirectUrl: pref.initPoint,
      });
    }

    return NextResponse.json({
      mode: 'simulator',
      orderId: order.id,
      receiptToken,
      totalCents: order.totalCents,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth/guard';
import { createCoupon, listCoupons } from '@/lib/db';
import { handleApiError } from '@/lib/api-utils';

const couponSchema = z.object({
  code: z.string().min(2, 'Código deve ter ao menos 2 caracteres.'),
  discountType: z.enum(['percent', 'fixed']),
  discountValue: z.coerce.number().int().min(1),
  minOrderCents: z.coerce.number().int().min(0).default(0),
  maxUses: z.coerce.number().int().min(1).nullable().default(null),
  expiresAt: z.string().nullable().default(null),
  isActive: z.boolean().default(true),
});

export async function GET() {
  try {
    await requireAdmin();
    const coupons = await listCoupons();
    return NextResponse.json({ coupons });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const parsed = couponSchema.parse(await req.json());
    const coupon = await createCoupon(parsed);
    return NextResponse.json({ coupon }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

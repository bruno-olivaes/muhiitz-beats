import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth/guard';
import { deleteCoupon, updateCoupon } from '@/lib/db';
import { handleApiError } from '@/lib/api-utils';

const patchCouponSchema = z.object({
  code: z.string().min(2).optional(),
  discountType: z.enum(['percent', 'fixed']).optional(),
  discountValue: z.coerce.number().int().min(1).optional(),
  minOrderCents: z.coerce.number().int().min(0).optional(),
  maxUses: z.coerce.number().int().min(1).nullable().optional(),
  expiresAt: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const parsed = patchCouponSchema.parse(await req.json());
    const coupon = await updateCoupon(id, parsed);
    if (!coupon) {
      return NextResponse.json({ error: 'Cupom não encontrado.' }, { status: 404 });
    }
    return NextResponse.json({ coupon });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const ok = await deleteCoupon(id);
    if (!ok) {
      return NextResponse.json({ error: 'Cupom não encontrado.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}

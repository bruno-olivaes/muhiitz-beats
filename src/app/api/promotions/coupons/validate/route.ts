import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCouponByCode } from '@/lib/db';
import { validateCouponForSubtotal } from '@/lib/pricing';
import { handleApiError } from '@/lib/api-utils';

const validateSchema = z.object({
  code: z.string().min(1),
  subtotalAfterBulkCents: z.coerce.number().int().min(0).default(0),
});

export async function POST(req: Request) {
  try {
    const { code, subtotalAfterBulkCents } = validateSchema.parse(await req.json());
    const coupon = await getCouponByCode(code);
    if (!coupon) {
      return NextResponse.json({ error: 'Cupom não encontrado.' }, { status: 404 });
    }
    const err = validateCouponForSubtotal(coupon, subtotalAfterBulkCents, new Date());
    if (err) {
      return NextResponse.json({ error: err }, { status: 400 });
    }
    return NextResponse.json({ coupon });
  } catch (err) {
    return handleApiError(err);
  }
}

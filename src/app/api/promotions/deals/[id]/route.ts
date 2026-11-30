import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth/guard';
import { deleteBulkDeal, updateBulkDeal } from '@/lib/db';
import { handleApiError } from '@/lib/api-utils';

const patchDealSchema = z.object({
  name: z.string().min(1).optional(),
  buyQuantity: z.coerce.number().int().min(1).max(20).optional(),
  freeQuantity: z.coerce.number().int().min(1).max(20).optional(),
  appliesToLicenseIds: z.array(z.string()).optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const parsed = patchDealSchema.parse(await req.json());
    const deal = await updateBulkDeal(id, parsed);
    if (!deal) {
      return NextResponse.json({ error: 'Combo não encontrado.' }, { status: 404 });
    }
    return NextResponse.json({ deal });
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
    const ok = await deleteBulkDeal(id);
    if (!ok) {
      return NextResponse.json({ error: 'Combo não encontrado.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}

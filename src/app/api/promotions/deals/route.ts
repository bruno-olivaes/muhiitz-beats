import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser, requireAdmin } from '@/lib/auth/guard';
import { createBulkDeal, listBulkDeals } from '@/lib/db';
import { handleApiError } from '@/lib/api-utils';

const dealSchema = z.object({
  name: z.string().min(1, 'Nome do combo é obrigatório.'),
  buyQuantity: z.coerce.number().int().min(1).max(20),
  freeQuantity: z.coerce.number().int().min(1).max(20),
  appliesToLicenseIds: z.array(z.string()).default([]),
  isActive: z.boolean().default(true),
});

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const wantAll = searchParams.get('all') === '1';
    let onlyActive = true;
    if (wantAll) {
      const user = await getCurrentUser();
      if (user?.role === 'admin') onlyActive = false;
    }
    const deals = await listBulkDeals(onlyActive);
    return NextResponse.json({ deals });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const parsed = dealSchema.parse(await req.json());
    const deal = await createBulkDeal(parsed);
    return NextResponse.json({ deal }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

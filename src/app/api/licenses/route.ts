import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser, requireAdmin } from '@/lib/auth/guard';
import { createLicense, listLicenses } from '@/lib/db';
import { slugify } from '@/lib/format';
import { handleApiError } from '@/lib/api-utils';

const createLicenseSchema = z.object({
  name: z.string().min(1, 'Nome da licença é obrigatório.'),
  slug: z.string().optional(),
  description: z.string().optional().default(''),
  priceCents: z.coerce.number().int().min(0),
  deliversMp3: z.boolean().default(true),
  deliversWav: z.boolean().default(false),
  deliversStems: z.boolean().default(false),
  isExclusive: z.boolean().default(false),
  features: z.array(z.string()).default([]),
  sortOrder: z.coerce.number().int().default(10),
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
    const licenses = await listLicenses(onlyActive);
    return NextResponse.json({ licenses });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const parsed = createLicenseSchema.parse(await req.json());
    const slug = slugify(parsed.slug || parsed.name) || `lic-${Date.now()}`;
    const license = await createLicense({ ...parsed, slug });
    return NextResponse.json({ license }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

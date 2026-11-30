import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth/guard';
import { deleteLicense, updateLicense } from '@/lib/db';
import { slugify } from '@/lib/format';
import { handleApiError } from '@/lib/api-utils';

const patchLicenseSchema = z.object({
  name: z.string().min(1).optional(),
  slug: z.string().min(1).optional(),
  description: z.string().optional(),
  priceCents: z.coerce.number().int().min(0).optional(),
  deliversMp3: z.boolean().optional(),
  deliversWav: z.boolean().optional(),
  deliversStems: z.boolean().optional(),
  isExclusive: z.boolean().optional(),
  features: z.array(z.string()).optional(),
  sortOrder: z.coerce.number().int().optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const parsed = patchLicenseSchema.parse(await req.json());
    const license = await updateLicense(id, {
      ...parsed,
      slug: parsed.slug ? slugify(parsed.slug) : undefined,
    });
    if (!license) {
      return NextResponse.json({ error: 'Licença não encontrada.' }, { status: 404 });
    }
    return NextResponse.json({ license });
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
    const ok = await deleteLicense(id);
    if (!ok) {
      return NextResponse.json({ error: 'Licença não encontrada.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}

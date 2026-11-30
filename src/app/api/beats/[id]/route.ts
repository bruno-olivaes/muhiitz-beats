import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser, requireAdmin } from '@/lib/auth/guard';
import { deleteBeat, getBeatById, updateBeat } from '@/lib/db';
import { slugify } from '@/lib/format';
import { handleApiError } from '@/lib/api-utils';

const overrideSchema = z.object({
  licenseTierId: z.string().min(1),
  priceCents: z.number().int().min(0).nullable(),
  isEnabled: z.boolean(),
});

const patchBeatSchema = z.object({
  title: z.string().min(1).optional(),
  slug: z.string().min(1).optional(),
  bpm: z.coerce.number().int().min(40).max(280).optional(),
  musicalKey: z.string().min(1).optional(),
  genre: z.string().min(1).optional(),
  mood: z.string().optional(),
  tags: z.array(z.string()).optional(),
  durationSec: z.coerce.number().int().min(0).optional(),
  coverUrl: z.string().optional(),
  previewAudioUrl: z.string().optional(),
  untaggedMp3Key: z.string().optional(),
  wavKey: z.string().optional(),
  stemsZipKey: z.string().optional(),
  status: z.enum(['draft', 'published', 'exclusive_sold']).optional(),
  isFeatured: z.boolean().optional(),
  overrides: z.array(overrideSchema).optional(),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const beat = await getBeatById(id);
    if (!beat) {
      return NextResponse.json({ error: 'Beat não encontrado.' }, { status: 404 });
    }
    if (beat.status === 'draft') {
      const user = await getCurrentUser();
      if (user?.role !== 'admin') {
        return NextResponse.json({ error: 'Beat não encontrado.' }, { status: 404 });
      }
    }
    return NextResponse.json({ beat });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const parsed = patchBeatSchema.parse(await req.json());
    const beat = await updateBeat(id, {
      ...parsed,
      slug: parsed.slug ? slugify(parsed.slug) : undefined,
      overrides: parsed.overrides
        ? parsed.overrides.map((o) => ({
            beatId: id,
            licenseTierId: o.licenseTierId,
            priceCents: o.priceCents,
            isEnabled: o.isEnabled,
          }))
        : undefined,
    });
    if (!beat) {
      return NextResponse.json({ error: 'Beat não encontrado.' }, { status: 404 });
    }
    return NextResponse.json({ beat });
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
    const deleted = await deleteBeat(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Beat não encontrado.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}

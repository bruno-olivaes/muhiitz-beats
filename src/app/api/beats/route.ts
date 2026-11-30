import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser, requireAdmin } from '@/lib/auth/guard';
import { createBeat, listBeats } from '@/lib/db';
import { slugify } from '@/lib/format';
import { handleApiError } from '@/lib/api-utils';

const overrideSchema = z.object({
  licenseTierId: z.string().min(1),
  priceCents: z.number().int().min(0).nullable(),
  isEnabled: z.boolean(),
});

const createBeatSchema = z.object({
  title: z.string().min(1, 'Título é obrigatório.'),
  slug: z.string().optional(),
  bpm: z.coerce.number().int().min(40).max(280),
  musicalKey: z.string().min(1).default('Am'),
  genre: z.string().min(1).default('Trap'),
  mood: z.string().optional().default('Dark'),
  tags: z.array(z.string()).optional().default([]),
  durationSec: z.coerce.number().int().min(0).optional().default(180),
  coverUrl: z.string().optional().default(''),
  previewAudioUrl: z.string().optional().default(''),
  untaggedMp3Key: z.string().optional().default(''),
  wavKey: z.string().optional().default(''),
  stemsZipKey: z.string().optional().default(''),
  status: z.enum(['draft', 'published', 'exclusive_sold']).optional().default('published'),
  isFeatured: z.boolean().optional().default(false),
  overrides: z.array(overrideSchema).optional().default([]),
});

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const wantAll = searchParams.get('all') === '1';
    let includeDrafts = false;
    if (wantAll) {
      const user = await getCurrentUser();
      includeDrafts = user?.role === 'admin';
    }
    const beats = await listBeats(includeDrafts);
    return NextResponse.json({ beats });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const parsed = createBeatSchema.parse(await req.json());
    const slug = slugify(parsed.slug || parsed.title) || `beat-${Date.now()}`;
    const beat = await createBeat({
      ...parsed,
      slug,
      overrides: parsed.overrides.map((o) => ({
        beatId: '',
        licenseTierId: o.licenseTierId,
        priceCents: o.priceCents,
        isEnabled: o.isEnabled,
      })),
    });
    return NextResponse.json({ beat }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

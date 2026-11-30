import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth/guard';
import { createUploadTarget } from '@/lib/storage';
import { handleApiError } from '@/lib/api-utils';

const presignSchema = z.object({
  kind: z.enum(['cover', 'preview', 'mp3', 'wav', 'stems', 'site']),
  filename: z.string().min(1),
  contentType: z.string().min(1).default('application/octet-stream'),
});

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const parsed = presignSchema.parse(await req.json());
    const target = await createUploadTarget(parsed);
    return NextResponse.json(target);
  } catch (err) {
    return handleApiError(err);
  }
}

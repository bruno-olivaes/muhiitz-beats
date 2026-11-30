import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/guard';
import { saveLocalUpload } from '@/lib/storage';
import { handleApiError } from '@/lib/api-utils';

async function handleLocalUpload(req: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const key = searchParams.get('key');
    const visibility = searchParams.get('visibility') === 'public' ? 'public' : 'private';

    if (!key) {
      return NextResponse.json({ error: 'Chave de arquivo ausente.' }, { status: 400 });
    }

    const arrayBuffer = await req.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    if (buffer.length === 0) {
      return NextResponse.json({ error: 'Arquivo vazio.' }, { status: 400 });
    }

    const savedRef = await saveLocalUpload({ key, visibility, buffer });
    return NextResponse.json({
      ok: true,
      key,
      publicUrl: visibility === 'public' ? savedRef : null,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(req: Request) {
  return handleLocalUpload(req);
}

export async function POST(req: Request) {
  return handleLocalUpload(req);
}

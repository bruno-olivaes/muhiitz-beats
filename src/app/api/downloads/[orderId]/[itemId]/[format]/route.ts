import fs from 'fs/promises';
import path from 'path';
import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/guard';
import { getBeatById, getOrderById } from '@/lib/db';
import { getPrivateDownloadTarget } from '@/lib/storage';
import { signReceiptToken } from '@/lib/auth/session';
import { handleApiError } from '@/lib/api-utils';

export async function GET(
  req: Request,
  context: { params: Promise<{ orderId: string; itemId: string; format: string }> }
) {
  try {
    const { orderId, itemId, format } = await context.params;
    const url = new URL(req.url);
    const token = url.searchParams.get('token');

    const order = await getOrderById(orderId);
    if (!order) {
      return NextResponse.json({ error: 'Pedido não encontrado.' }, { status: 404 });
    }

    const user = await getCurrentUser();
    const validReceipt = token && token === signReceiptToken(order.id);
    const isOwner =
      user &&
      (user.role === 'admin' ||
        order.userId === user.id ||
        order.buyerEmail.toLowerCase() === user.email.toLowerCase());

    if (!isOwner && !validReceipt) {
      return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
    }

    if (order.status !== 'paid') {
      return NextResponse.json(
        { error: 'O pagamento deste pedido ainda não foi confirmado.' },
        { status: 403 }
      );
    }

    const item = order.items.find((i) => i.id === itemId);
    if (!item) {
      return NextResponse.json({ error: 'Item do pedido não encontrado.' }, { status: 404 });
    }

    const beat = await getBeatById(item.beatId);
    if (!beat) {
      return NextResponse.json({ error: 'Beat não encontrado.' }, { status: 404 });
    }

    let fileKey = '';
    let ext = 'mp3';
    let contentType = 'audio/mpeg';

    if (format === 'mp3') {
      if (!item.deliversMp3) {
        return NextResponse.json({ error: 'Sua licença não inclui MP3.' }, { status: 403 });
      }
      fileKey = beat.untaggedMp3Key;
      ext = path.extname(fileKey).replace('.', '') || 'mp3';
      contentType = ext === 'wav' ? 'audio/wav' : 'audio/mpeg';
    } else if (format === 'wav') {
      if (!item.deliversWav) {
        return NextResponse.json({ error: 'Sua licença não inclui WAV.' }, { status: 403 });
      }
      fileKey = beat.wavKey;
      ext = path.extname(fileKey).replace('.', '') || 'wav';
      contentType = 'audio/wav';
    } else if (format === 'stems') {
      if (!item.deliversStems) {
        return NextResponse.json({ error: 'Sua licença não inclui Stems.' }, { status: 403 });
      }
      fileKey = beat.stemsZipKey;
      ext = path.extname(fileKey).replace('.', '') || 'zip';
      contentType = 'application/zip';
    } else {
      return NextResponse.json({ error: 'Formato inválido.' }, { status: 400 });
    }

    if (!fileKey) {
      return NextResponse.json(
        { error: `Arquivo ${format.toUpperCase()} ainda não cadastrado para este beat.` },
        { status: 404 }
      );
    }

    const safeName = `${beat.slug || 'beat'}-${format}.${ext}`;
    const target = await getPrivateDownloadTarget({ key: fileKey, filename: safeName });

    if (target.type === 'redirect') {
      return NextResponse.redirect(target.url);
    }

    const fileBuffer = await fs.readFile(target.filePath).catch(() => null);
    if (!fileBuffer) {
      return NextResponse.json(
        { error: 'Arquivo não encontrado no armazenamento local.' },
        { status: 404 }
      );
    }

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${safeName}"`,
        'Content-Length': String(fileBuffer.length),
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

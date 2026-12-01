import crypto from 'crypto';
import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { isR2Configured } from '@/lib/env';
import { createR2PresignedGetUrl, createR2PresignedPutUrl } from './r2';

export type UploadKind = 'cover' | 'preview' | 'mp3' | 'wav' | 'stems' | 'site';

export function getUploadVisibility(kind: UploadKind): 'public' | 'private' {
  if (kind === 'cover' || kind === 'preview' || kind === 'site') {
    return 'public';
  }
  return 'private';
}

export function sanitizeUploadKey(kind: UploadKind, filename: string): string {
  const ext = path.extname(filename).toLowerCase().replace(/[^a-z0-9.]/g, '') || '.bin';
  const base = path
    .basename(filename, path.extname(filename))
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const rand = crypto.randomBytes(4).toString('hex');
  return `${kind}/${Date.now()}-${rand}-${base || 'file'}${ext}`;
}

export async function createUploadTarget(params: {
  kind: UploadKind;
  filename: string;
  contentType: string;
}): Promise<{
  mode: 'r2' | 'local';
  uploadUrl: string;
  key: string;
  publicUrl: string | null;
}> {
  const visibility = getUploadVisibility(params.kind);
  const key = sanitizeUploadKey(params.kind, params.filename);

  if (isR2Configured()) {
    const r2 = await createR2PresignedPutUrl({
      key,
      contentType: params.contentType,
      visibility,
    });
    return { mode: 'r2', ...r2 };
  }

  const query = new URLSearchParams({
    key,
    visibility,
  });

  return {
    mode: 'local',
    uploadUrl: `/api/upload/local?${query.toString()}`,
    key,
    publicUrl: visibility === 'public' ? `/uploads/${key}` : null,
  };
}

export function resolveLocalFilePath(
  key: string,
  visibility: 'public' | 'private',
  useTmp = false
): string {
  const cleanKey = key.replace(/^\/+/, '').replace(/\.\./g, '');
  const baseDir = useTmp
    ? path.resolve(os.tmpdir(), 'muhiitz-uploads', visibility)
    : visibility === 'public'
      ? path.resolve(process.cwd(), 'public', 'uploads')
      : path.resolve(process.cwd(), 'uploads');
  const fullPath = path.resolve(baseDir, cleanKey);
  if (!fullPath.startsWith(baseDir)) {
    throw new Error('INVALID_PATH');
  }
  return fullPath;
}

export async function saveLocalUpload(params: {
  key: string;
  visibility: 'public' | 'private';
  buffer: Buffer;
}): Promise<string> {
  const target = resolveLocalFilePath(
    params.key,
    params.visibility,
    Boolean(process.env.VERCEL)
  );
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, params.buffer);
  return params.visibility === 'public' ? `/uploads/${params.key}` : params.key;
}

export async function getPrivateDownloadTarget(params: {
  key: string;
  filename: string;
}): Promise<{ type: 'redirect'; url: string } | { type: 'local'; filePath: string }> {
  if (isR2Configured()) {
    const url = await createR2PresignedGetUrl({
      key: params.key,
      filename: params.filename,
      expiresInSeconds: 900,
    });
    return { type: 'redirect', url };
  }

  const repoPath = resolveLocalFilePath(params.key, 'private', false);
  try {
    await fs.access(repoPath);
    return { type: 'local', filePath: repoPath };
  } catch {
    const tmpPath = resolveLocalFilePath(params.key, 'private', true);
    return { type: 'local', filePath: tmpPath };
  }
}

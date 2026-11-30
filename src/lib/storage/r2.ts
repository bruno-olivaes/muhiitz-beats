import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

function createR2Client(): S3Client {
  const accountId = process.env.R2_ACCOUNT_ID!;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID!;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY!;

  return new S3Client({
    region: 'auto',
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });
}

export async function createR2PresignedPutUrl(params: {
  key: string;
  contentType: string;
  visibility: 'public' | 'private';
}): Promise<{ uploadUrl: string; key: string; publicUrl: string | null }> {
  const client = createR2Client();
  const bucket =
    params.visibility === 'public'
      ? process.env.R2_PUBLIC_BUCKET!
      : process.env.R2_PRIVATE_BUCKET!;

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: params.key,
    ContentType: params.contentType,
  });

  const uploadUrl = await getSignedUrl(client, command, { expiresIn: 900 });
  const baseUrl = (process.env.R2_PUBLIC_BASE_URL || '').replace(/\/+$/, '');
  const publicUrl =
    params.visibility === 'public' && baseUrl ? `${baseUrl}/${params.key}` : null;

  return {
    uploadUrl,
    key: params.key,
    publicUrl,
  };
}

export async function createR2PresignedGetUrl(params: {
  key: string;
  filename: string;
  expiresInSeconds?: number;
}): Promise<string> {
  const client = createR2Client();
  const bucket = process.env.R2_PRIVATE_BUCKET!;

  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: params.key,
    ResponseContentDisposition: `attachment; filename="${params.filename.replace(/"/g, '')}"`,
  });

  return getSignedUrl(client, command, {
    expiresIn: params.expiresInSeconds ?? 900,
  });
}

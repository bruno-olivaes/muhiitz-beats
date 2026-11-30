import { NextResponse } from 'next/server';
import { incrementBeatPlays } from '@/lib/db';
import { handleApiError } from '@/lib/api-utils';

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const playsCount = await incrementBeatPlays(id);
    return NextResponse.json({ playsCount });
  } catch (err) {
    return handleApiError(err);
  }
}

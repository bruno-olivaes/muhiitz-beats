import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth/guard';
import { listOrders } from '@/lib/db';
import { handleApiError } from '@/lib/api-utils';

export async function GET() {
  try {
    const user = await requireUser();
    const orders =
      user.role === 'admin'
        ? await listOrders()
        : await listOrders({ userId: user.id, email: user.email });
    return NextResponse.json({ orders });
  } catch (err) {
    return handleApiError(err);
  }
}

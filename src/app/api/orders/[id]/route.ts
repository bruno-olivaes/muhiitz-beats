import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin, requireUser } from '@/lib/auth/guard';
import { getOrderById, updateOrderStatus } from '@/lib/db';
import { handleApiError } from '@/lib/api-utils';

const patchOrderSchema = z.object({
  status: z.enum(['pending', 'paid', 'cancelled', 'refunded']),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const order = await getOrderById(id);
    if (!order) {
      return NextResponse.json({ error: 'Pedido não encontrado.' }, { status: 404 });
    }
    const isOwner =
      order.userId === user.id ||
      order.buyerEmail.toLowerCase() === user.email.toLowerCase();
    if (user.role !== 'admin' && !isOwner) {
      return NextResponse.json({ error: 'Acesso negado.' }, { status: 403 });
    }
    return NextResponse.json({ order });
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
    const { status } = patchOrderSchema.parse(await req.json());
    const order = await updateOrderStatus(id, status);
    if (!order) {
      return NextResponse.json({ error: 'Pedido não encontrado.' }, { status: 404 });
    }
    return NextResponse.json({ order });
  } catch (err) {
    return handleApiError(err);
  }
}

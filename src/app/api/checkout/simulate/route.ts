import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isMercadoPagoConfigured } from '@/lib/env';
import { getOrderById, markOrderPaid } from '@/lib/db';
import { signReceiptToken } from '@/lib/auth/session';
import { handleApiError } from '@/lib/api-utils';

const simulateSchema = z.object({
  orderId: z.string().min(1),
  paymentMethod: z.enum(['pix', 'cartao']).default('pix'),
});

export async function POST(req: Request) {
  try {
    if (isMercadoPagoConfigured()) {
      return NextResponse.json(
        { error: 'Simulador desativado com Mercado Pago em produção.' },
        { status: 403 }
      );
    }

    const { orderId, paymentMethod } = simulateSchema.parse(await req.json());
    const order = await getOrderById(orderId);
    if (!order) {
      return NextResponse.json({ error: 'Pedido não encontrado.' }, { status: 404 });
    }

    const updated = await markOrderPaid(orderId, {
      mpPaymentId: `sim-${paymentMethod}-${Date.now()}`,
      paymentMethod: `simulador_${paymentMethod}`,
    });

    const receiptToken = signReceiptToken(orderId);

    return NextResponse.json({
      order: updated,
      redirectUrl: `/checkout/sucesso?orderId=${orderId}&token=${receiptToken}`,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

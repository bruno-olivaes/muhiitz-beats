import { NextResponse } from 'next/server';
import { isMercadoPagoConfigured } from '@/lib/env';
import { getMercadoPagoPayment } from '@/lib/payments/mercadopago';
import { markOrderPaid } from '@/lib/db';

export async function POST(req: Request) {
  try {
    if (!isMercadoPagoConfigured()) {
      return NextResponse.json({ ok: true, ignored: 'mp_not_configured' });
    }

    const url = new URL(req.url);
    const body = (await req.json().catch(() => ({}))) as {
      type?: string;
      topic?: string;
      data?: { id?: string | number };
      id?: string | number;
    };

    const topic = body.type || body.topic || url.searchParams.get('type') || url.searchParams.get('topic');
    const paymentId = String(
      body.data?.id || body.id || url.searchParams.get('data.id') || url.searchParams.get('id') || ''
    );

    if (topic === 'payment' && paymentId) {
      const payment = await getMercadoPagoPayment(paymentId);
      if (payment.status === 'approved' && payment.externalReference) {
        await markOrderPaid(payment.externalReference, {
          mpPaymentId: payment.id,
          paymentMethod: payment.paymentTypeId,
        });
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error('Mercado Pago webhook error:', err);
    return NextResponse.json({ received: true });
  }
}

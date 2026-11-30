import { getAppUrl } from '@/lib/env';
import type { Order } from '@/types';

export interface MercadoPagoPreferenceResponse {
  id: string;
  initPoint: string;
}

export async function createMercadoPagoPreference(
  order: Order
): Promise<MercadoPagoPreferenceResponse> {
  const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;
  if (!accessToken) {
    throw new Error('MERCADO_PAGO_NOT_CONFIGURED');
  }

  const appUrl = getAppUrl();

  const items = [
    {
      id: order.id,
      title:
        order.items.length === 1
          ? `${order.items[0].beatTitle} (${order.items[0].licenseName})`
          : `Pedido Muhiitz Beats (${order.items.length} licenças)`,
      quantity: 1,
      currency_id: 'BRL',
      unit_price: Number((order.totalCents / 100).toFixed(2)),
    },
  ];

  const body = {
    items,
    payer: {
      name: order.buyerName,
      email: order.buyerEmail,
    },
    external_reference: order.id,
    notification_url: `${appUrl}/api/webhooks/mercadopago`,
    back_urls: {
      success: `${appUrl}/checkout/sucesso?orderId=${order.id}`,
      pending: `${appUrl}/checkout/sucesso?orderId=${order.id}&pending=1`,
      failure: `${appUrl}/checkout?orderId=${order.id}&error=1`,
    },
    auto_return: 'approved',
    statement_descriptor: 'MUHIITZ BEATS',
  };

  const res = await fetch('https://api.mercadopago.com/checkout/preferences', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Mercado Pago preference error: ${res.status} ${text}`);
  }

  const json = (await res.json()) as { id: string; init_point: string; sandbox_init_point?: string };
  return {
    id: json.id,
    initPoint: json.init_point || json.sandbox_init_point || '',
  };
}

export interface MercadoPagoPaymentInfo {
  id: string;
  status: string;
  externalReference: string;
  paymentTypeId: string;
}

export async function getMercadoPagoPayment(paymentId: string): Promise<MercadoPagoPaymentInfo> {
  const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;
  if (!accessToken) {
    throw new Error('MERCADO_PAGO_NOT_CONFIGURED');
  }

  const res = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Mercado Pago payment lookup error: ${res.status} ${text}`);
  }

  const json = (await res.json()) as {
    id: number | string;
    status: string;
    external_reference?: string;
    payment_type_id?: string;
  };

  return {
    id: String(json.id),
    status: json.status,
    externalReference: json.external_reference || '',
    paymentTypeId: json.payment_type_id || 'mercadopago',
  };
}

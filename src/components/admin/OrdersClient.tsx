'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatBRL } from '@/lib/format';
import type { Order, OrderStatus } from '@/types';

export function OrdersClient({ initialOrders }: { initialOrders: Order[] }) {
  const router = useRouter();
  const [orders, setOrders] = useState(initialOrders);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = (await res.json()) as { order?: Order };
      if (res.ok && data.order) {
        setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order! : o)));
        router.refresh();
      }
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-black text-white">Pedidos</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Acompanhe pagamentos via Pix/Cartão ou libere manualmente pedidos negociados no WhatsApp.
        </p>
      </div>

      <div className="space-y-3">
        {orders.map((order) => (
          <div
            key={order.id}
            className="rounded-2xl bg-surface-900 border border-white/10 p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-bold text-white">
                  #{order.id} • {order.buyerName}{' '}
                  {order.buyerArtistName ? `(${order.buyerArtistName})` : ''}
                </p>
                <p className="text-xs text-zinc-400">
                  {order.buyerEmail} • {new Date(order.createdAt).toLocaleString('pt-BR')} •{' '}
                  {order.paymentMethod}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-display font-black text-lg text-white">
                  {formatBRL(order.totalCents)}
                </span>
                <select
                  disabled={updatingId === order.id}
                  value={order.status}
                  onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                  className="px-3 py-1.5 rounded-lg bg-surface-850 border border-white/15 text-xs font-bold text-white"
                >
                  <option value="pending">Pendente</option>
                  <option value="paid">Pago (Liberado)</option>
                  <option value="cancelled">Cancelado</option>
                  <option value="refunded">Estornado</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-white/5 text-xs">
              {order.items.map((item) => (
                <span
                  key={item.id}
                  className="px-2.5 py-1 rounded-lg bg-surface-850 border border-white/10 text-zinc-300"
                >
                  {item.beatTitle} — <strong>{item.licenseName}</strong>
                  {item.isFreeFromDeal ? ' (Grátis Combo)' : ''}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

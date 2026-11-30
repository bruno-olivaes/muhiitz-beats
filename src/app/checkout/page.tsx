'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle2, CreditCard, Lock, QrCode, ShoppingBag } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatBRL } from '@/lib/format';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, pricing, coupon, clearCart } = useCart();

  const [buyerName, setBuyerName] = useState('');
  const [buyerArtistName, setBuyerArtistName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Simulator state when Mercado Pago token is not configured
  const [simOrder, setSimOrder] = useState<{
    orderId: string;
    totalCents: number;
  } | null>(null);
  const [simulatingPay, setSimulatingPay] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((data: { user?: { fullName?: string; artistName?: string; email?: string } | null }) => {
        if (data.user) {
          if (data.user.fullName) setBuyerName(data.user.fullName);
          if (data.user.artistName) setBuyerArtistName(data.user.artistName);
          if (data.user.email) setBuyerEmail(data.user.email);
        }
      })
      .catch(() => undefined);
  }, []);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          buyerName,
          buyerEmail,
          buyerArtistName,
          couponCode: coupon?.code || '',
          items,
        }),
      });
      const data = (await res.json()) as {
        mode?: 'mercadopago' | 'simulator' | 'direct';
        orderId?: string;
        totalCents?: number;
        redirectUrl?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || 'Erro ao iniciar checkout.');
        setLoading(false);
        return;
      }

      if ((data.mode === 'mercadopago' || data.mode === 'direct') && data.redirectUrl) {
        if (data.mode === 'direct') clearCart();
        window.location.href = data.redirectUrl;
        return;
      }

      if (data.mode === 'simulator' && data.orderId) {
        setSimOrder({
          orderId: data.orderId,
          totalCents: data.totalCents ?? pricing.totalCents,
        });
      }
    } catch {
      setError('Falha ao conectar com o servidor.');
    } finally {
      setLoading(false);
    }
  };

  const handleSimulatePayment = async (paymentMethod: 'pix' | 'cartao') => {
    if (!simOrder) return;
    setSimulatingPay(true);
    setError('');
    try {
      const res = await fetch('/api/checkout/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: simOrder.orderId, paymentMethod }),
      });
      const data = (await res.json()) as { redirectUrl?: string; error?: string };
      if (!res.ok || !data.redirectUrl) {
        setError(data.error || 'Erro ao confirmar pagamento.');
        setSimulatingPay(false);
        return;
      }
      clearCart();
      router.push(data.redirectUrl);
    } catch {
      setError('Erro ao simular pagamento.');
      setSimulatingPay(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-950 pb-28">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-white transition mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar ao catálogo</span>
        </Link>

        <h1 className="font-display text-2xl sm:text-3xl font-black text-white mb-8">
          FINALIZAR COMPRA
        </h1>

        {pricing.items.length === 0 && !simOrder ? (
          <div className="p-12 text-center rounded-2xl bg-surface-900 border border-white/10">
            <ShoppingBag className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
            <p className="text-zinc-300 font-semibold">Seu carrinho está vazio.</p>
            <Link
              href="/"
              className="mt-4 inline-block px-5 py-2.5 rounded-xl bg-accent text-white text-sm font-bold"
            >
              Explorar Beats
            </Link>
          </div>
        ) : simOrder ? (
          <div className="max-w-lg mx-auto rounded-2xl bg-surface-900 border border-accent/40 p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent/15 text-accent flex items-center justify-center">
                <QrCode className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-accent">
                  Simulador Sandbox Local
                </span>
                <h2 className="font-display font-bold text-lg text-white">
                  Pedido #{simOrder.orderId}
                </h2>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-surface-950 border border-white/10 flex items-center justify-between">
              <span className="text-sm text-zinc-400">Valor total</span>
              <span className="font-display font-black text-2xl text-white">
                {formatBRL(simOrder.totalCents)}
              </span>
            </div>

            <p className="text-xs text-zinc-400 leading-relaxed">
              Como nenhum token do Mercado Pago foi configurado em <code className="text-zinc-200">.env.local</code>, você pode aprovar o pedido agora no modo simulador para testar a trava de exclusividade e o download seguro dos arquivos.
            </p>

            {error && <p className="text-xs text-rose-400">{error}</p>}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={simulatingPay}
                onClick={() => handleSimulatePayment('pix')}
                className="inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold transition disabled:opacity-60"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Aprovar Pix Agora</span>
              </button>
              <button
                type="button"
                disabled={simulatingPay}
                onClick={() => handleSimulatePayment('cartao')}
                className="inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-accent hover:brightness-110 text-white text-sm font-bold transition disabled:opacity-60"
              >
                <CreditCard className="w-4 h-4" />
                <span>Aprovar Cartão</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-8">
            <form
              onSubmit={handleCheckout}
              className="rounded-2xl bg-surface-900 border border-white/10 p-6 space-y-5"
            >
              <h2 className="font-display font-bold text-lg text-white">
                Dados para o contrato & entrega
              </h2>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Nome Completo *
                </label>
                <input
                  type="text"
                  required
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Ex: João da Silva"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-850 border border-white/10 text-sm text-white focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Nome Artístico / Vulgo (opcional)
                </label>
                <input
                  type="text"
                  value={buyerArtistName}
                  onChange={(e) => setBuyerArtistName(e.target.value)}
                  placeholder="Nome que sai nos créditos / contrato"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-850 border border-white/10 text-sm text-white focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  E-mail para receber os arquivos *
                </label>
                <input
                  type="email"
                  required
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-850 border border-white/10 text-sm text-white focus:outline-none focus:border-accent"
                />
              </div>

              {error && (
                <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/25 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-accent text-white font-bold text-sm hover:brightness-110 transition shadow-lg shadow-accent/25 disabled:opacity-60"
              >
                <Lock className="w-4 h-4" />
                <span>
                  {loading
                    ? 'Gerando pagamento...'
                    : `Ir para Pagamento (${formatBRL(pricing.totalCents)})`}
                </span>
              </button>
            </form>

            <div className="rounded-2xl bg-surface-900 border border-white/10 p-6 space-y-4 h-fit">
              <h2 className="font-display font-bold text-lg text-white">Resumo do Pedido</h2>

              <div className="space-y-3">
                {pricing.items.map((item) => (
                  <div
                    key={`${item.beatId}-${item.licenseTierId}`}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-white truncate">{item.beatTitle}</p>
                      <p className="text-xs text-zinc-400">
                        {item.licenseName}
                        {item.isFreeFromDeal ? ' • GRÁTIS NO COMBO' : ''}
                      </p>
                    </div>
                    <span className="font-semibold text-white shrink-0">
                      {item.isFreeFromDeal ? 'R$ 0,00' : formatBRL(item.unitPriceCents)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-white/10 space-y-2 text-sm">
                <div className="flex justify-between text-zinc-400">
                  <span>Subtotal</span>
                  <span>{formatBRL(pricing.subtotalCents)}</span>
                </div>
                {pricing.bulkDiscountCents > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Combo ({pricing.appliedDealName})</span>
                    <span>-{formatBRL(pricing.bulkDiscountCents)}</span>
                  </div>
                )}
                {pricing.couponDiscountCents > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Cupom ({pricing.appliedCouponCode})</span>
                    <span>-{formatBRL(pricing.couponDiscountCents)}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-display font-black text-white pt-2 border-t border-white/10">
                  <span>Total</span>
                  <span>{formatBRL(pricing.totalCents)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Sparkles, Tag, Trash2 } from 'lucide-react';
import { formatBRL } from '@/lib/format';
import type { BulkDeal, Coupon, LicenseTier } from '@/types';

export function PromotionsClient({
  initialDeals,
  initialCoupons,
  licenses,
}: {
  initialDeals: BulkDeal[];
  initialCoupons: Coupon[];
  licenses: LicenseTier[];
}) {
  const router = useRouter();
  const [deals, setDeals] = useState(initialDeals);
  const [coupons, setCoupons] = useState(initialCoupons);

  // New deal state
  const [dealName, setDealName] = useState('');
  const [buyQty, setBuyQty] = useState('2');
  const [freeQty, setFreeQty] = useState('1');
  const [dealLicIds, setDealLicIds] = useState<string[]>([]);

  // New coupon state
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'percent' | 'fixed'>('percent');
  const [discountVal, setDiscountVal] = useState('15');
  const [minOrderReais, setMinOrderReais] = useState('0');
  const [maxUses, setMaxUses] = useState('100');

  const [error, setError] = useState('');

  const handleCreateDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/promotions/deals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: dealName,
        buyQuantity: Number(buyQty),
        freeQuantity: Number(freeQty),
        appliesToLicenseIds: dealLicIds,
        isActive: true,
      }),
    });
    const data = (await res.json()) as { deal?: BulkDeal; error?: string };
    if (!res.ok || !data.deal) {
      setError(data.error || 'Erro ao criar combo.');
      return;
    }
    setDeals((prev) => [data.deal!, ...prev]);
    setDealName('');
    setDealLicIds([]);
    router.refresh();
  };

  const toggleDeal = async (deal: BulkDeal) => {
    const res = await fetch(`/api/promotions/deals/${deal.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !deal.isActive }),
    });
    const data = (await res.json()) as { deal?: BulkDeal };
    if (res.ok && data.deal) {
      setDeals((prev) => prev.map((d) => (d.id === deal.id ? data.deal! : d)));
      router.refresh();
    }
  };

  const deleteDeal = async (id: string) => {
    const res = await fetch(`/api/promotions/deals/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setDeals((prev) => prev.filter((d) => d.id !== id));
      router.refresh();
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const numericVal =
      discountType === 'percent'
        ? Math.round(Number(discountVal))
        : Math.round(Number(discountVal.replace(',', '.')) * 100);
    const minCents = Math.round(Number(minOrderReais.replace(',', '.')) * 100) || 0;

    const res = await fetch('/api/promotions/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code,
        discountType,
        discountValue: numericVal,
        minOrderCents: minCents,
        maxUses: maxUses ? Number(maxUses) : null,
        expiresAt: null,
        isActive: true,
      }),
    });
    const data = (await res.json()) as { coupon?: Coupon; error?: string };
    if (!res.ok || !data.coupon) {
      setError(data.error || 'Erro ao criar cupom.');
      return;
    }
    setCoupons((prev) => [data.coupon!, ...prev]);
    setCode('');
    router.refresh();
  };

  const toggleCoupon = async (coupon: Coupon) => {
    const res = await fetch(`/api/promotions/coupons/${coupon.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !coupon.isActive }),
    });
    const data = (await res.json()) as { coupon?: Coupon };
    if (res.ok && data.coupon) {
      setCoupons((prev) => prev.map((c) => (c.id === coupon.id ? data.coupon! : c)));
      router.refresh();
    }
  };

  const deleteCoupon = async (id: string) => {
    const res = await fetch(`/api/promotions/coupons/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setCoupons((prev) => prev.filter((c) => c.id !== id));
      router.refresh();
    }
  };

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-black text-white">
          Combos & Cupons
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Configure combos automáticos estilo BeatStars (ex: Compre 2, Leve 1) e códigos promocionais.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-300">
          {error}
        </div>
      )}

      {/* Bulk Deals */}
      <section className="rounded-2xl bg-surface-900 border border-white/10 p-6 space-y-5">
        <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-accent" />
          <span>Combos Automáticos (Bulk Deals)</span>
        </h2>

        <form onSubmit={handleCreateDeal} className="p-4 rounded-xl bg-surface-850 border border-white/10 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              required
              value={dealName}
              onChange={(e) => setDealName(e.target.value)}
              placeholder="Nome (ex: Leve 4 Pague 3)"
              className="sm:col-span-2 px-3 py-2 rounded-lg bg-surface-900 border border-white/10 text-xs text-white"
            />
            <input
              type="number"
              min={1}
              value={buyQty}
              onChange={(e) => setBuyQty(e.target.value)}
              placeholder="Compra X"
              className="px-3 py-2 rounded-lg bg-surface-900 border border-white/10 text-xs text-white"
            />
            <input
              type="number"
              min={1}
              value={freeQty}
              onChange={(e) => setFreeQty(e.target.value)}
              placeholder="Ganha Y"
              className="px-3 py-2 rounded-lg bg-surface-900 border border-white/10 text-xs text-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-300">
            <span className="text-zinc-400">Válido para (vazio = todas não-exclusivas):</span>
            {licenses
              .filter((l) => !l.isExclusive)
              .map((l) => (
                <label key={l.id} className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={dealLicIds.includes(l.id)}
                    onChange={(e) =>
                      setDealLicIds((prev) =>
                        e.target.checked ? [...prev, l.id] : prev.filter((id) => id !== l.id)
                      )
                    }
                  />
                  <span>{l.name}</span>
                </label>
              ))}
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-white text-xs font-bold"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Adicionar Combo</span>
          </button>
        </form>

        <div className="space-y-2.5">
          {deals.map((deal) => (
            <div
              key={deal.id}
              className="p-4 rounded-xl bg-surface-850 border border-white/10 flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <p className="font-bold text-sm text-white">{deal.name}</p>
                <p className="text-xs text-zinc-400">
                  Compre {deal.buyQuantity}, leve {deal.freeQuantity} grátis
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleDeal(deal)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                    deal.isActive
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                      : 'bg-zinc-500/15 border-zinc-500/30 text-zinc-300'
                  }`}
                >
                  {deal.isActive ? 'Ativo' : 'Pausado'}
                </button>
                <button
                  type="button"
                  onClick={() => deleteDeal(deal.id)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Coupons */}
      <section className="rounded-2xl bg-surface-900 border border-white/10 p-6 space-y-5">
        <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
          <Tag className="w-5 h-5 text-accent" />
          <span>Cupons de Desconto</span>
        </h2>

        <form onSubmit={handleCreateCoupon} className="p-4 rounded-xl bg-surface-850 border border-white/10 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="CÓDIGO (ex: POA15)"
              className="px-3 py-2 rounded-lg bg-surface-900 border border-white/10 text-xs text-white font-mono"
            />
            <select
              value={discountType}
              onChange={(e) => setDiscountType(e.target.value as 'percent' | 'fixed')}
              className="px-3 py-2 rounded-lg bg-surface-900 border border-white/10 text-xs text-white"
            >
              <option value="percent">Porcentagem (%)</option>
              <option value="fixed">Valor Fixo (R$)</option>
            </select>
            <input
              type="text"
              required
              value={discountVal}
              onChange={(e) => setDiscountVal(e.target.value)}
              placeholder={discountType === 'percent' ? '% (ex: 15)' : 'R$ (ex: 30)'}
              className="px-3 py-2 rounded-lg bg-surface-900 border border-white/10 text-xs text-white"
            />
            <input
              type="text"
              value={minOrderReais}
              onChange={(e) => setMinOrderReais(e.target.value)}
              placeholder="Mínimo R$ (ex: 100)"
              className="px-3 py-2 rounded-lg bg-surface-900 border border-white/10 text-xs text-white"
            />
            <input
              type="number"
              value={maxUses}
              onChange={(e) => setMaxUses(e.target.value)}
              placeholder="Limite usos"
              className="px-3 py-2 rounded-lg bg-surface-900 border border-white/10 text-xs text-white"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-white text-xs font-bold"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Criar Cupom</span>
          </button>
        </form>

        <div className="space-y-2.5">
          {coupons.map((coupon) => (
            <div
              key={coupon.id}
              className="p-4 rounded-xl bg-surface-850 border border-white/10 flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <p className="font-mono font-bold text-sm text-white">{coupon.code}</p>
                <p className="text-xs text-zinc-400">
                  {coupon.discountType === 'percent'
                    ? `${coupon.discountValue}% de desconto`
                    : `${formatBRL(coupon.discountValue)} de desconto`}{' '}
                  • Mínimo: {formatBRL(coupon.minOrderCents)} • Usos: {coupon.usesCount}
                  {coupon.maxUses !== null ? `/${coupon.maxUses}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleCoupon(coupon)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                    coupon.isActive
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                      : 'bg-zinc-500/15 border-zinc-500/30 text-zinc-300'
                  }`}
                >
                  {coupon.isActive ? 'Ativo' : 'Inativo'}
                </button>
                <button
                  type="button"
                  onClick={() => deleteCoupon(coupon.id)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, ShoppingBag, Sparkles, Tag, Trash2, X } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatBRL } from '@/lib/format';

export function CartDrawer() {
  const {
    isDrawerOpen,
    closeDrawer,
    pricing,
    removeItem,
    applyCoupon,
    removeCoupon,
    coupon,
    couponError,
  } = useCart();

  const [codeDraft, setCodeDraft] = useState('');
  const [applying, setApplying] = useState(false);

  if (!isDrawerOpen) return null;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codeDraft.trim()) return;
    setApplying(true);
    await applyCoupon(codeDraft);
    setApplying(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      onClick={closeDrawer}
    >
      <aside
        className="w-full max-w-md bg-surface-900 border-l border-white/10 h-full flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-accent" />
            <h2 className="font-display font-bold text-lg text-white">
              Seu Carrinho ({pricing.items.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {pricing.upsellHint && (
            <div className="p-3.5 rounded-xl bg-accent/15 border border-accent/35 text-xs text-zinc-100 flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-accent shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white">{pricing.upsellHint.dealName}</p>
                <p className="text-zinc-300 mt-0.5">
                  Adicione mais <strong>{pricing.upsellHint.remainingToUnlock}</strong>{' '}
                  {pricing.upsellHint.remainingToUnlock === 1 ? 'beat elegível' : 'beats elegíveis'} e ganhe{' '}
                  <strong>{pricing.upsellHint.freeQuantity} grátis</strong>!
                </p>
              </div>
            </div>
          )}

          {pricing.items.length === 0 ? (
            <div className="py-16 text-center">
              <ShoppingBag className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
              <p className="text-sm font-semibold text-zinc-300">Seu carrinho está vazio</p>
              <p className="text-xs text-zinc-500 mt-1">
                Escolha um beat no catálogo e selecione sua licença.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {pricing.items.map((item) => (
                <div
                  key={`${item.beatId}-${item.licenseTierId}`}
                  className="p-3.5 rounded-xl bg-surface-850 border border-white/10 flex items-center gap-3"
                >
                  <img
                    src={item.coverUrl || '/demo-covers/zona-sul-404.svg'}
                    alt={item.beatTitle}
                    className="w-12 h-12 rounded-lg object-cover border border-white/10 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-sm text-white truncate">{item.beatTitle}</p>
                    <p className="text-xs text-zinc-400">{item.licenseName}</p>
                    {item.isFreeFromDeal && (
                      <span className="inline-block mt-1 px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
                        Grátis no Combo
                      </span>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    {item.isFreeFromDeal ? (
                      <div>
                        <span className="text-xs line-through text-zinc-500 block">
                          {formatBRL(item.unitPriceCents)}
                        </span>
                        <span className="text-sm font-bold text-emerald-400">R$ 0,00</span>
                      </div>
                    ) : (
                      <span className="text-sm font-bold text-white">
                        {formatBRL(item.unitPriceCents)}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.beatId, item.licenseTierId)}
                    aria-label="Remover item"
                    className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-white/5 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {pricing.items.length > 0 && (
            <div className="pt-2">
              {coupon ? (
                <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs">
                  <div className="flex items-center gap-2 text-emerald-300 font-semibold">
                    <Tag className="w-3.5 h-3.5" />
                    <span>Cupom aplicado: {coupon.code}</span>
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-zinc-400 hover:text-white underline"
                  >
                    Remover
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={codeDraft}
                    onChange={(e) => setCodeDraft(e.target.value.toUpperCase())}
                    placeholder="Cupom (ex: MUHIITZ10)"
                    className="flex-1 px-3 py-2 rounded-lg bg-surface-850 border border-white/10 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-accent"
                  />
                  <button
                    type="submit"
                    disabled={applying}
                    className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold text-white transition"
                  >
                    {applying ? '...' : 'Aplicar'}
                  </button>
                </form>
              )}
              {couponError && <p className="text-xs text-rose-400 mt-1.5">{couponError}</p>}
            </div>
          )}
        </div>

        {pricing.items.length > 0 && (
          <div className="p-5 border-t border-white/10 bg-surface-950/70 space-y-3">
            <div className="space-y-1.5 text-xs sm:text-sm">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal</span>
                <span>{formatBRL(pricing.subtotalCents)}</span>
              </div>
              {pricing.bulkDiscountCents > 0 && (
                <div className="flex justify-between text-emerald-400 font-medium">
                  <span>Combo ({pricing.appliedDealName})</span>
                  <span>-{formatBRL(pricing.bulkDiscountCents)}</span>
                </div>
              )}
              {pricing.couponDiscountCents > 0 && (
                <div className="flex justify-between text-emerald-400 font-medium">
                  <span>Cupom ({pricing.appliedCouponCode})</span>
                  <span>-{formatBRL(pricing.couponDiscountCents)}</span>
                </div>
              )}
              <div className="flex justify-between text-base sm:text-lg font-display font-black text-white pt-2 border-t border-white/10">
                <span>Total</span>
                <span>{formatBRL(pricing.totalCents)}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              onClick={closeDrawer}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-accent text-white font-bold text-sm hover:brightness-110 transition shadow-lg shadow-accent/25"
            >
              <span>Finalizar Compra (Pix / Cartão)</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}

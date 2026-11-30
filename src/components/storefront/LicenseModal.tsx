'use client';

import { useState } from 'react';
import { Check, Crown, FileAudio, ShoppingCart, Sparkles, X } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatBRL } from '@/lib/format';
import { resolveBeatLicensePriceCents } from '@/lib/pricing';
import type { Beat, BulkDeal, LicenseTier } from '@/types';

export function LicenseModal({
  beat,
  licenses,
  bulkDeals,
  onClose,
}: {
  beat: Beat | null;
  licenses: LicenseTier[];
  bulkDeals: BulkDeal[];
  onClose: () => void;
}) {
  const { addItem } = useCart();
  const [selectedId, setSelectedId] = useState<string>('');

  if (!beat) return null;

  const availableLicenses = licenses
    .filter((l) => l.isActive)
    .map((l) => ({
      license: l,
      ...resolveBeatLicensePriceCents(beat, l),
    }))
    .filter((entry) => entry.isEnabled);

  const activeSelection =
    availableLicenses.find((e) => e.license.id === selectedId) || availableLicenses[0];

  const activeDeal = bulkDeals.find((d) => d.isActive);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-surface-900 border border-white/15 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-white/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <img
              src={beat.coverUrl || '/demo-covers/zona-sul-404.svg'}
              alt={beat.title}
              className="w-12 h-12 rounded-lg object-cover border border-white/10 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-widest text-zinc-400">
                Escolha sua licença
              </p>
              <h3 className="font-display font-bold text-lg text-white truncate">
                {beat.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-3">
          {activeDeal && (
            <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-accent/15 border border-accent/30 text-xs sm:text-sm text-zinc-100">
              <Sparkles className="w-4 h-4 text-accent shrink-0" />
              <span>
                <strong>{activeDeal.name}</strong> — válido para licenças não-exclusivas elegíveis no carrinho.
              </span>
            </div>
          )}

          {beat.status === 'exclusive_sold' ? (
            <div className="p-6 text-center rounded-xl bg-surface-850 border border-white/10">
              <Crown className="w-8 h-8 text-amber-400 mx-auto mb-2" />
              <p className="text-white font-semibold">Licença Exclusiva já vendida</p>
              <p className="text-xs text-zinc-400 mt-1">
                Este instrumental foi adquirido com exclusividade e não está mais disponível para novas licenças.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {availableLicenses.map(({ license, priceCents }) => {
                const isSelected = activeSelection?.license.id === license.id;
                const formats = [
                  license.deliversMp3 ? 'MP3' : null,
                  license.deliversWav ? 'WAV' : null,
                  license.deliversStems ? 'STEMS' : null,
                ]
                  .filter(Boolean)
                  .join(' + ');

                return (
                  <button
                    key={license.id}
                    type="button"
                    onClick={() => setSelectedId(license.id)}
                    className={`w-full text-left p-4 rounded-xl border transition ${
                      isSelected
                        ? 'bg-accent/10 border-accent shadow-lg shadow-accent/10'
                        : 'bg-surface-850 border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                            isSelected ? 'border-accent bg-accent' : 'border-zinc-500'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 text-white" />}
                        </span>
                        <span className="font-bold text-white flex items-center gap-1.5">
                          {license.name}
                          {license.isExclusive && (
                            <Crown className="w-4 h-4 text-amber-400" />
                          )}
                        </span>
                      </div>
                      <span className="font-display font-extrabold text-base sm:text-lg text-white">
                        {formatBRL(priceCents)}
                      </span>
                    </div>

                    <div className="mt-2 pl-6.5 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/5 text-zinc-200 font-medium">
                        <FileAudio className="w-3 h-3 text-accent" />
                        {formats}
                      </span>
                      <span>{license.description}</span>
                    </div>

                    {isSelected && license.features.length > 0 && (
                      <ul className="mt-3 pl-6.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-zinc-300">
                        {license.features.map((feat, idx) => (
                          <li key={idx} className="flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5 text-accent shrink-0" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {beat.status !== 'exclusive_sold' && activeSelection && (
          <div className="p-4 sm:p-5 border-t border-white/10 bg-surface-950/60 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-zinc-400">{activeSelection.license.name}</p>
              <p className="font-display font-extrabold text-xl text-white">
                {formatBRL(activeSelection.priceCents)}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                addItem(beat, activeSelection.license);
                onClose();
              }}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-accent text-white font-bold text-sm hover:brightness-110 transition shadow-lg shadow-accent/25"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Adicionar ao Carrinho</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

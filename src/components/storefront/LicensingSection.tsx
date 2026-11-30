import { Check, Crown, Sparkles } from 'lucide-react';
import { formatBRL } from '@/lib/format';
import type { BulkDeal, LicenseTier } from '@/types';

export function LicensingSection({
  licenses,
  bulkDeals,
}: {
  licenses: LicenseTier[];
  bulkDeals: BulkDeal[];
}) {
  const activeLicenses = licenses.filter((l) => l.isActive);
  const activeDeals = bulkDeals.filter((d) => d.isActive);

  return (
    <section id="licencas" className="border-t border-white/10 bg-surface-900/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent">
            TRANSPARÊNCIA & DIREITOS
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-black text-white mt-2">
            PLANOS DE LICENÇA
          </h2>
          <p className="text-sm text-zinc-400 mt-2">
            Escolha o formato ideal para o tamanho do seu lançamento. Todos os planos liberam o download imediato sem tag.
          </p>
        </div>

        {activeDeals.length > 0 && (
          <div className="mb-8 flex flex-wrap items-center justify-center gap-3">
            {activeDeals.map((deal) => (
              <div
                key={deal.id}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/15 border border-accent/40 text-xs sm:text-sm font-semibold text-white"
              >
                <Sparkles className="w-4 h-4 text-accent" />
                <span>{deal.name}</span>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {activeLicenses.map((lic) => (
            <div
              key={lic.id}
              className={`rounded-2xl p-5 border flex flex-col justify-between transition ${
                lic.isExclusive
                  ? 'bg-gradient-to-b from-amber-500/10 to-surface-900 border-amber-500/40'
                  : lic.slug.includes('wav')
                    ? 'bg-gradient-to-b from-accent/15 to-surface-900 border-accent/50'
                    : 'bg-surface-900 border-white/10'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display font-bold text-base text-white">
                    {lic.name}
                  </h3>
                  {lic.isExclusive && <Crown className="w-4 h-4 text-amber-400 shrink-0" />}
                </div>
                <p className="font-display font-black text-2xl text-white mt-2">
                  {formatBRL(lic.priceCents)}
                </p>
                <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                  {lic.description}
                </p>

                <ul className="mt-4 pt-4 border-t border-white/10 space-y-2 text-xs text-zinc-300">
                  {lic.features.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-accent shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href="#catalogo"
                className="mt-6 block text-center w-full py-2.5 rounded-xl bg-white/5 hover:bg-accent text-white text-xs font-bold uppercase tracking-wider border border-white/10 hover:border-accent transition"
              >
                Escolher Beat
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

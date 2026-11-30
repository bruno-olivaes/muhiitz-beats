'use client';

import { Flame, Search } from 'lucide-react';
import type { SiteSettings } from '@/types';

export function HeroSection({
  settings,
  searchQuery,
  onSearchChange,
  genres,
  selectedGenre,
  onSelectGenre,
}: {
  settings: SiteSettings;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  genres: string[];
  selectedGenre: string;
  onSelectGenre: (genre: string) => void;
}) {
  return (
    <section className="relative overflow-hidden border-b border-white/10">
      {settings.heroImageUrl ? (
        <div
          className="absolute inset-0 bg-cover bg-center opacity-45"
          style={{ backgroundImage: `url(${settings.heroImageUrl})` }}
        />
      ) : null}
      <div className="absolute inset-0 bg-gradient-to-b from-surface-950/60 via-surface-950/85 to-surface-950" />
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[620px] h-[280px] rounded-full bg-accent/20 blur-[120px] pointer-events-none" />

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 py-14 sm:py-20 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-semibold uppercase tracking-widest text-zinc-300 mb-5">
          <Flame className="w-3.5 h-3.5 text-accent" />
          <span>{settings.tagline}</span>
        </div>

        <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white uppercase leading-[1.05]">
          {settings.heroTitle}
        </h1>

        <p className="mt-4 max-w-2xl mx-auto text-sm sm:text-base text-zinc-300 leading-relaxed">
          {settings.heroSubtitle}
        </p>

        <div className="mt-8 max-w-2xl mx-auto">
          <div className="relative flex items-center">
            <Search className="w-5 h-5 text-zinc-400 absolute left-4 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar por nome do beat, vibe, tag ou estilo (ex: drill, 808, dark)..."
              className="w-full pl-12 pr-4 py-3.5 sm:py-4 rounded-xl bg-surface-900/95 border border-white/15 text-white placeholder:text-zinc-500 text-sm sm:text-base focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent shadow-2xl"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {['Todos', ...genres].map((g) => {
              const active = selectedGenre === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => onSelectGenre(g)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide transition border ${
                    active
                      ? 'bg-accent border-accent text-white shadow-md shadow-accent/25'
                      : 'bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {g}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

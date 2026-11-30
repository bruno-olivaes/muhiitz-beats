'use client';

import { useMemo, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { BeatRow } from './BeatRow';
import type { Beat, LicenseTier } from '@/types';

export function BeatCatalog({
  beats,
  licenses,
  searchQuery,
  selectedGenre,
  onSelectLicense,
}: {
  beats: Beat[];
  licenses: LicenseTier[];
  searchQuery: string;
  selectedGenre: string;
  onSelectLicense: (beat: Beat) => void;
}) {
  const [bpmFilter, setBpmFilter] = useState<'all' | 'slow' | 'mid' | 'fast'>('all');
  const [keyFilter, setKeyFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'popular' | 'bpm_asc' | 'bpm_desc'>('recent');

  const keys = useMemo(
    () => Array.from(new Set(beats.map((b) => b.musicalKey).filter(Boolean))).sort(),
    [beats]
  );

  const filteredBeats = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = beats.filter((beat) => {
      if (selectedGenre !== 'Todos' && beat.genre.toLowerCase() !== selectedGenre.toLowerCase()) {
        return false;
      }
      if (bpmFilter === 'slow' && beat.bpm >= 110) return false;
      if (bpmFilter === 'mid' && (beat.bpm < 110 || beat.bpm > 138)) return false;
      if (bpmFilter === 'fast' && beat.bpm <= 138) return false;
      if (keyFilter !== 'all' && beat.musicalKey !== keyFilter) return false;

      if (q) {
        const hay = [beat.title, beat.genre, beat.mood, beat.musicalKey, ...beat.tags]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'popular') {
      return [...list].sort((a, b) => b.playsCount - a.playsCount);
    }
    if (sortBy === 'bpm_asc') {
      return [...list].sort((a, b) => a.bpm - b.bpm);
    }
    if (sortBy === 'bpm_desc') {
      return [...list].sort((a, b) => b.bpm - a.bpm);
    }
    return [...list].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [beats, searchQuery, selectedGenre, bpmFilter, keyFilter, sortBy]);

  return (
    <section id="catalogo" className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-black text-white tracking-tight">
            CATÁLOGO DE BEATS
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            {filteredBeats.length} {filteredBeats.length === 1 ? 'beat encontrado' : 'beats encontrados'} • Preview instantâneo com entrega automática
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs text-zinc-400 mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Filtros:</span>
          </div>

          <select
            value={bpmFilter}
            onChange={(e) => setBpmFilter(e.target.value as typeof bpmFilter)}
            className="px-3 py-2 rounded-lg bg-surface-900 border border-white/10 text-xs text-zinc-200 focus:outline-none focus:border-accent"
          >
            <option value="all">Qualquer BPM</option>
            <option value="slow">Até 109 BPM (Boom Bap)</option>
            <option value="mid">110 – 138 BPM (Funk / Trap)</option>
            <option value="fast">139+ BPM (Drill / Grime)</option>
          </select>

          <select
            value={keyFilter}
            onChange={(e) => setKeyFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-surface-900 border border-white/10 text-xs text-zinc-200 focus:outline-none focus:border-accent"
          >
            <option value="all">Qualquer Tom</option>
            {keys.map((k) => (
              <option key={k} value={k}>
                Tom: {k}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="px-3 py-2 rounded-lg bg-surface-900 border border-white/10 text-xs text-zinc-200 focus:outline-none focus:border-accent"
          >
            <option value="recent">Mais recentes</option>
            <option value="popular">Mais tocados</option>
            <option value="bpm_asc">BPM (menor → maior)</option>
            <option value="bpm_desc">BPM (maior → menor)</option>
          </select>
        </div>
      </div>

      {/* Table Header (desktop) */}
      <div className="hidden md:grid grid-cols-[56px_minmax(180px,2fr)_80px_70px_minmax(140px,1.2fr)_70px_180px] gap-4 px-4 pb-2 text-[11px] font-bold uppercase tracking-widest text-zinc-500">
        <span />
        <span>Título</span>
        <span>BPM</span>
        <span>Tom</span>
        <span>Tags</span>
        <span>Tempo</span>
        <span className="text-right">Licença</span>
      </div>

      <div className="space-y-2">
        {filteredBeats.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-surface-900/60 border border-white/10 text-zinc-400">
            Nenhum beat corresponde aos filtros atuais. Tente limpar a busca ou mudar o gênero.
          </div>
        ) : (
          filteredBeats.map((beat) => (
            <BeatRow
              key={beat.id}
              beat={beat}
              queue={filteredBeats}
              licenses={licenses}
              onSelectLicense={onSelectLicense}
            />
          ))
        )}
      </div>
    </section>
  );
}

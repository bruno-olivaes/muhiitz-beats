'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Check, Crown, Pause, Play, Share2, ShoppingBag } from 'lucide-react';
import { usePlayer } from '@/context/PlayerContext';
import { formatBRL, formatDuration } from '@/lib/format';
import { resolveBeatLicensePriceCents } from '@/lib/pricing';
import type { Beat, LicenseTier } from '@/types';

export function BeatRow({
  beat,
  queue,
  licenses,
  onSelectLicense,
}: {
  beat: Beat;
  queue: Beat[];
  licenses: LicenseTier[];
  onSelectLicense: (beat: Beat) => void;
}) {
  const { currentBeat, isPlaying, playBeat } = usePlayer();
  const [copied, setCopied] = useState(false);

  const isThisBeat = currentBeat?.id === beat.id;
  const isThisPlaying = isThisBeat && isPlaying;

  // Find lowest enabled non-exclusive (or any) price
  const enabledPrices = licenses
    .filter((l) => l.isActive)
    .map((l) => resolveBeatLicensePriceCents(beat, l))
    .filter((x) => x.isEnabled)
    .map((x) => x.priceCents);
  const startingPriceCents = enabledPrices.length > 0 ? Math.min(...enabledPrices) : 0;

  const handleShare = async () => {
    const url = `${window.location.origin}/beat/${beat.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className={`group grid grid-cols-[auto_1fr_auto] md:grid-cols-[auto_minmax(180px,2fr)_80px_70px_minmax(140px,1.2fr)_70px_auto] items-center gap-3 sm:gap-4 px-3 sm:px-4 py-3 rounded-xl border transition ${
        isThisBeat
          ? 'bg-surface-850 border-accent/50 shadow-lg shadow-accent/5'
          : 'bg-surface-900/65 border-white/5 hover:border-white/15 hover:bg-surface-850/80'
      }`}
    >
      {/* Cover + Play overlay */}
      <button
        type="button"
        onClick={() => playBeat(beat, queue)}
        className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden shrink-0 border border-white/10 focus:outline-none"
        aria-label={isThisPlaying ? `Pausar ${beat.title}` : `Tocar ${beat.title}`}
      >
        <img
          src={beat.coverUrl || '/demo-covers/zona-sul-404.svg'}
          alt={beat.title}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />
        <div
          className={`absolute inset-0 flex items-center justify-center transition ${
            isThisPlaying
              ? 'bg-black/55 opacity-100'
              : 'bg-black/55 opacity-0 group-hover:opacity-100'
          }`}
        >
          {isThisPlaying ? (
            <Pause className="w-5 h-5 text-white fill-white" />
          ) : (
            <Play className="w-5 h-5 text-white fill-white ml-0.5" />
          )}
        </div>
      </button>

      {/* Title & Genre */}
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <Link
            href={`/beat/${beat.slug}`}
            className="font-semibold text-sm sm:text-base text-white hover:text-accent transition truncate"
          >
            {beat.title}
          </Link>
          {isThisPlaying && (
            <span className="inline-flex items-end gap-0.5 h-3.5 shrink-0" aria-hidden="true">
              <span className="w-0.5 h-full bg-accent rounded-full eq-bar-1 origin-bottom" />
              <span className="w-0.5 h-full bg-accent rounded-full eq-bar-2 origin-bottom" />
              <span className="w-0.5 h-full bg-accent rounded-full eq-bar-3 origin-bottom" />
            </span>
          )}
          {beat.isFeatured && (
            <span className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-accent/15 text-accent text-[10px] font-bold uppercase tracking-wider">
              Destaque
            </span>
          )}
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-400">
          <span className="text-zinc-300 font-medium">{beat.genre}</span>
          <span className="md:hidden">• {beat.bpm} BPM</span>
          <span className="md:hidden">• {beat.musicalKey}</span>
          {beat.mood && <span className="hidden sm:inline">• {beat.mood}</span>}
        </div>
      </div>

      {/* BPM (desktop) */}
      <div className="hidden md:block text-xs font-mono text-zinc-300">
        {beat.bpm} <span className="text-zinc-500">BPM</span>
      </div>

      {/* Key (desktop) */}
      <div className="hidden md:block text-xs font-mono text-zinc-300">{beat.musicalKey}</div>

      {/* Tags (desktop) */}
      <div className="hidden md:flex flex-wrap gap-1.5 overflow-hidden">
        {beat.tags.slice(0, 3).map((tag) => (
          <span
            key={tag}
            className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[11px] text-zinc-300"
          >
            #{tag}
          </span>
        ))}
      </div>

      {/* Duration (desktop) */}
      <div className="hidden md:block text-xs font-mono text-zinc-400">
        {formatDuration(beat.durationSec)}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 justify-end">
        <button
          type="button"
          onClick={handleShare}
          title="Copiar link do beat"
          className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white/5 border border-white/10 text-zinc-400 hover:text-white hover:bg-white/10 transition"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
        </button>

        {beat.status === 'exclusive_sold' ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase tracking-wide">
            <Crown className="w-3.5 h-3.5" />
            <span>Exclusivo Vendido</span>
          </span>
        ) : (
          <button
            type="button"
            onClick={() => onSelectLicense(beat)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-accent text-white text-xs sm:text-sm font-bold hover:brightness-110 transition shadow-md shadow-accent/20"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{formatBRL(startingPriceCents)}</span>
          </button>
        )}
      </div>
    </div>
  );
}

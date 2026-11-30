'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Crown, Pause, Play, Share2, ShoppingBag } from 'lucide-react';
import { usePlayer } from '@/context/PlayerContext';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { LicenseModal } from './LicenseModal';
import { formatBRL, formatDuration } from '@/lib/format';
import { resolveBeatLicensePriceCents } from '@/lib/pricing';
import type { Beat, BulkDeal, LicenseTier, SiteSettings, UserProfile } from '@/types';

export function BeatDetailClient({
  beat,
  licenses,
  bulkDeals,
  settings,
  user,
}: {
  beat: Beat;
  licenses: LicenseTier[];
  bulkDeals: BulkDeal[];
  settings: SiteSettings;
  user: UserProfile | null;
}) {
  const { currentBeat, isPlaying, playBeat } = usePlayer();
  const [modalOpen, setModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const isThisPlaying = currentBeat?.id === beat.id && isPlaying;

  const availableLicenses = licenses
    .filter((l) => l.isActive)
    .map((l) => ({
      license: l,
      ...resolveBeatLicensePriceCents(beat, l),
    }))
    .filter((x) => x.isEnabled);

  const lowestPrice =
    availableLicenses.length > 0
      ? Math.min(...availableLicenses.map((x) => x.priceCents))
      : 0;

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface-950">
      <Navbar settings={settings} user={user} />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-white transition mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para o catálogo</span>
        </Link>

        <div className="rounded-2xl bg-surface-900 border border-white/10 p-6 sm:p-8 flex flex-col md:flex-row gap-8 items-start">
          <div className="relative w-full md:w-72 aspect-square rounded-xl overflow-hidden border border-white/10 shrink-0 group">
            <img
              src={beat.coverUrl || '/demo-covers/zona-sul-404.svg'}
              alt={beat.title}
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={() => playBeat(beat, [beat])}
              className="absolute inset-0 flex items-center justify-center bg-black/45 hover:bg-black/60 transition"
            >
              <span className="w-16 h-16 rounded-full bg-accent text-white flex items-center justify-center shadow-2xl shadow-accent/40">
                {isThisPlaying ? (
                  <Pause className="w-7 h-7 fill-white" />
                ) : (
                  <Play className="w-7 h-7 fill-white ml-1" />
                )}
              </span>
            </button>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-accent/15 border border-accent/30 text-accent text-xs font-bold uppercase tracking-wider">
                {beat.genre}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-zinc-300 text-xs font-mono">
                {beat.bpm} BPM
              </span>
              <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-zinc-300 text-xs font-mono">
                Tom: {beat.musicalKey}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-zinc-400 text-xs font-mono">
                {formatDuration(beat.durationSec)}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-black text-white mt-4">
              {beat.title}
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Prod. <strong className="text-zinc-200">{settings.brandName}</strong> • {beat.playsCount} plays
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {beat.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-xs text-zinc-300"
                >
                  #{tag}
                </span>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {beat.status === 'exclusive_sold' ? (
                <span className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-sm font-bold">
                  <Crown className="w-4 h-4" />
                  <span>Licença Exclusiva já vendida</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-accent text-white font-bold text-sm hover:brightness-110 transition shadow-lg shadow-accent/25"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Comprar Licença a partir de {formatBRL(lowestPrice)}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl bg-white/5 border border-white/10 text-zinc-200 text-sm font-semibold hover:bg-white/10 transition"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
                <span>{copied ? 'Link copiado!' : 'Compartilhar'}</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      <Footer settings={settings} />

      {modalOpen && (
        <LicenseModal
          beat={beat}
          licenses={licenses}
          bulkDeals={bulkDeals}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Pause, Play, ShoppingBag, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { usePlayer } from '@/context/PlayerContext';
import { useCart } from '@/context/CartContext';
import { formatDuration } from '@/lib/format';
import { LicenseModal } from './LicenseModal';

export function GlobalPlayer() {
  const {
    currentBeat,
    isPlaying,
    currentTime,
    duration,
    volume,
    togglePlay,
    playNext,
    playPrev,
    seek,
    setVolume,
  } = usePlayer();
  const { licensesById, bulkDeals } = useCart();
  const [modalOpen, setModalOpen] = useState(false);

  if (!currentBeat) return null;

  const licenses = Object.values(licensesById).sort((a, b) => a.sortOrder - b.sortOrder);
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <>
      <div className="fixed bottom-0 inset-x-0 z-40 border-t border-white/15 bg-surface-950/95 backdrop-blur-xl">
        {/* Progress bar at very top of player */}
        <div
          className="h-1.5 w-full bg-white/10 cursor-pointer group relative"
          onClick={(e) => {
            if (!duration) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            seek(ratio * duration);
          }}
        >
          <div
            className="h-full bg-accent transition-all duration-100"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-3">
          {/* Track info */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <img
              src={currentBeat.coverUrl || '/demo-covers/zona-sul-404.svg'}
              alt={currentBeat.title}
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-lg object-cover border border-white/10 shrink-0"
            />
            <div className="min-w-0">
              <Link
                href={`/beat/${currentBeat.slug}`}
                className="font-bold text-sm text-white hover:text-accent transition truncate block"
              >
                {currentBeat.title}
              </Link>
              <p className="text-[11px] text-zinc-400 truncate">
                {currentBeat.genre} • {currentBeat.bpm} BPM • {currentBeat.musicalKey}
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={playPrev}
              aria-label="Anterior"
              className="p-2 text-zinc-400 hover:text-white transition"
            >
              <SkipBack className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pausar' : 'Tocar'}
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-accent text-white flex items-center justify-center hover:brightness-110 transition shadow-lg shadow-accent/30"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 sm:w-5 sm:h-5 fill-white" />
              ) : (
                <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-white ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={playNext}
              aria-label="Próximo"
              className="p-2 text-zinc-400 hover:text-white transition"
            >
              <SkipForward className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <span className="hidden sm:inline-block text-xs font-mono text-zinc-400 min-w-[82px] text-center">
              {formatDuration(currentTime)} / {formatDuration(duration)}
            </span>
          </div>

          {/* Volume + Buy CTA */}
          <div className="flex items-center gap-3 flex-1 justify-end">
            <div className="hidden md:flex items-center gap-2">
              <button
                type="button"
                onClick={() => setVolume(volume > 0 ? 0 : 0.85)}
                className="text-zinc-400 hover:text-white transition"
                aria-label="Mudo"
              >
                {volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="w-20 accent-[rgb(var(--accent-rgb))]"
              />
            </div>

            {currentBeat.status !== 'exclusive_sold' && (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-accent text-white text-xs sm:text-sm font-bold hover:brightness-110 transition"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Comprar</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {modalOpen && (
        <LicenseModal
          beat={currentBeat}
          licenses={licenses}
          bulkDeals={bulkDeals}
          onClose={() => setModalOpen(false)}
        />
      )}
    </>
  );
}

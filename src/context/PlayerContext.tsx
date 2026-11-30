'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { Beat } from '@/types';

interface PlayerContextValue {
  queue: Beat[];
  currentBeat: Beat | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  playBeat: (beat: Beat, newQueue?: Beat[]) => void;
  togglePlay: () => void;
  playNext: () => void;
  playPrev: () => void;
  seek: (seconds: number) => void;
  setVolume: (vol: number) => void;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playedIdsRef = useRef<Set<string>>(new Set());

  const [queue, setQueue] = useState<Beat[]>([]);
  const [currentBeat, setCurrentBeat] = useState<Beat | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.85);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.volume = 0.85;
    audioRef.current = audio;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const onLoadedMetadata = () => setDuration(audio.duration || 0);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
    };
  }, []);

  const playBeat = useCallback(
    (beat: Beat, newQueue?: Beat[]) => {
      if (newQueue && newQueue.length > 0) {
        setQueue(newQueue);
      } else {
        setQueue((prev) => (prev.some((b) => b.id === beat.id) ? prev : [...prev, beat]));
      }

      const audio = audioRef.current;
      if (!audio) return;

      if (currentBeat?.id === beat.id) {
        if (audio.paused) {
          audio.play().catch(() => undefined);
        } else {
          audio.pause();
        }
        return;
      }

      if (!beat.previewAudioUrl) return;
      setCurrentBeat(beat);
      setCurrentTime(0);
      setDuration(beat.durationSec || 0);
      audio.src = beat.previewAudioUrl;
      audio.play().catch(() => undefined);

      if (!playedIdsRef.current.has(beat.id)) {
        playedIdsRef.current.add(beat.id);
        fetch(`/api/beats/${beat.id}/play`, { method: 'POST' }).catch(() => undefined);
      }
    },
    [currentBeat]
  );

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !currentBeat) return;
    if (audio.paused) {
      audio.play().catch(() => undefined);
    } else {
      audio.pause();
    }
  }, [currentBeat]);

  const playNext = useCallback(() => {
    if (!currentBeat || queue.length === 0) return;
    const idx = queue.findIndex((b) => b.id === currentBeat.id);
    const nextIdx = idx === -1 ? 0 : (idx + 1) % queue.length;
    const nextBeat = queue[nextIdx];
    if (nextBeat) {
      const audio = audioRef.current;
      if (!audio) return;
      setCurrentBeat(nextBeat);
      setCurrentTime(0);
      setDuration(nextBeat.durationSec || 0);
      audio.src = nextBeat.previewAudioUrl;
      audio.play().catch(() => undefined);
    }
  }, [currentBeat, queue]);

  const playPrev = useCallback(() => {
    if (!currentBeat || queue.length === 0) return;
    const idx = queue.findIndex((b) => b.id === currentBeat.id);
    const prevIdx = idx <= 0 ? queue.length - 1 : idx - 1;
    const prevBeat = queue[prevIdx];
    if (prevBeat) {
      const audio = audioRef.current;
      if (!audio) return;
      setCurrentBeat(prevBeat);
      setCurrentTime(0);
      setDuration(prevBeat.durationSec || 0);
      audio.src = prevBeat.previewAudioUrl;
      audio.play().catch(() => undefined);
    }
  }, [currentBeat, queue]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onEnded = () => {
      playNext();
    };
    audio.addEventListener('ended', onEnded);
    return () => audio.removeEventListener('ended', onEnded);
  }, [playNext]);

  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = seconds;
    setCurrentTime(seconds);
  }, []);

  const setVolume = useCallback((vol: number) => {
    const clamped = Math.max(0, Math.min(1, vol));
    setVolumeState(clamped);
    if (audioRef.current) {
      audioRef.current.volume = clamped;
    }
  }, []);

  return (
    <PlayerContext.Provider
      value={{
        queue,
        currentBeat,
        isPlaying,
        currentTime,
        duration,
        volume,
        playBeat,
        togglePlay,
        playNext,
        playPrev,
        seek,
        setVolume,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used inside PlayerProvider');
  return ctx;
}

'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Crown, Edit3, Plus, Trash2 } from 'lucide-react';
import type { Beat } from '@/types';

const STATUS_BADGE: Record<Beat['status'], { label: string; cls: string }> = {
  published: { label: 'Publicado', cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
  draft: { label: 'Rascunho', cls: 'bg-zinc-500/15 text-zinc-300 border-zinc-500/30' },
  exclusive_sold: { label: 'Exclusivo Vendido', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
};

export function BeatsListClient({ initialBeats }: { initialBeats: Beat[] }) {
  const router = useRouter();
  const [beats, setBeats] = useState(initialBeats);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (beat: Beat) => {
    if (!confirm(`Tem certeza que deseja excluir o beat "${beat.title}"?`)) return;
    setDeletingId(beat.id);
    try {
      const res = await fetch(`/api/beats/${beat.id}`, { method: 'DELETE' });
      if (res.ok) {
        setBeats((prev) => prev.filter((b) => b.id !== beat.id));
        router.refresh();
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-white">Beats</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Gerencie seu catálogo, arquivos privados, preços e status de exclusividade.
          </p>
        </div>

        <Link
          href="/admin/beats/novo"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent text-white text-sm font-bold hover:brightness-110 transition shadow-lg shadow-accent/25"
        >
          <Plus className="w-4 h-4" />
          <span>Novo Beat</span>
        </Link>
      </div>

      <div className="rounded-2xl bg-surface-900 border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 text-[11px] uppercase tracking-widest text-zinc-400 bg-surface-950/60">
              <tr>
                <th className="px-4 py-3">Beat</th>
                <th className="px-4 py-3">Gênero</th>
                <th className="px-4 py-3">BPM / Tom</th>
                <th className="px-4 py-3">Plays</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {beats.map((beat) => {
                const st = STATUS_BADGE[beat.status];
                return (
                  <tr key={beat.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={beat.coverUrl || '/demo-covers/zona-sul-404.svg'}
                          alt={beat.title}
                          className="w-10 h-10 rounded-lg object-cover border border-white/10 shrink-0"
                        />
                        <div>
                          <p className="font-semibold text-white flex items-center gap-1.5">
                            {beat.title}
                            {beat.status === 'exclusive_sold' && (
                              <Crown className="w-3.5 h-3.5 text-amber-400" />
                            )}
                          </p>
                          <p className="text-xs text-zinc-500 font-mono">/{beat.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-zinc-300">{beat.genre}</td>
                    <td className="px-4 py-3 font-mono text-xs text-zinc-300">
                      {beat.bpm} BPM • {beat.musicalKey}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-zinc-300">
                      {beat.playsCount}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full border text-xs font-semibold ${st.cls}`}
                      >
                        {st.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/admin/beats/${beat.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-zinc-200 transition"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Editar</span>
                        </Link>
                        <button
                          type="button"
                          disabled={deletingId === beat.id}
                          onClick={() => handleDelete(beat)}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-400 transition disabled:opacity-50"
                          title="Excluir"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save } from 'lucide-react';
import { FileUploader } from './FileUploader';
import { formatBRL, slugify } from '@/lib/format';
import type { Beat, BeatLicenseOverride, BeatStatus, LicenseTier } from '@/types';

export function BeatForm({
  initialBeat,
  licenses,
}: {
  initialBeat?: Beat;
  licenses: LicenseTier[];
}) {
  const router = useRouter();
  const isEditing = Boolean(initialBeat);

  const [title, setTitle] = useState(initialBeat?.title || '');
  const [slug, setSlug] = useState(initialBeat?.slug || '');
  const [bpm, setBpm] = useState(String(initialBeat?.bpm || 140));
  const [musicalKey, setMusicalKey] = useState(initialBeat?.musicalKey || 'Am');
  const [genre, setGenre] = useState(initialBeat?.genre || 'Trap');
  const [mood, setMood] = useState(initialBeat?.mood || 'Dark');
  const [tagsText, setTagsText] = useState((initialBeat?.tags || []).join(', '));
  const [durationSec, setDurationSec] = useState(String(initialBeat?.durationSec || 180));
  const [status, setStatus] = useState<BeatStatus>(initialBeat?.status || 'published');
  const [isFeatured, setIsFeatured] = useState(initialBeat?.isFeatured ?? false);

  const [coverUrl, setCoverUrl] = useState(initialBeat?.coverUrl || '');
  const [previewAudioUrl, setPreviewAudioUrl] = useState(initialBeat?.previewAudioUrl || '');
  const [untaggedMp3Key, setUntaggedMp3Key] = useState(initialBeat?.untaggedMp3Key || '');
  const [wavKey, setWavKey] = useState(initialBeat?.wavKey || '');
  const [stemsZipKey, setStemsZipKey] = useState(initialBeat?.stemsZipKey || '');

  const [overrides, setOverrides] = useState<Record<string, { priceReais: string; isEnabled: boolean }>>(
    () => {
      const map: Record<string, { priceReais: string; isEnabled: boolean }> = {};
      for (const lic of licenses) {
        const existing = initialBeat?.overrides?.find((o) => o.licenseTierId === lic.id);
        map[lic.id] = {
          priceReais:
            existing && existing.priceCents !== null
              ? (existing.priceCents / 100).toFixed(2)
              : '',
          isEnabled: existing ? existing.isEnabled : true,
        };
      }
      return map;
    }
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const parsedOverrides: Omit<BeatLicenseOverride, 'beatId'>[] = licenses.map((lic) => {
        const entry = overrides[lic.id] || { priceReais: '', isEnabled: true };
        const cleanReais = entry.priceReais.replace(',', '.').trim();
        const priceCents = cleanReais ? Math.round(Number(cleanReais) * 100) : null;
        return {
          licenseTierId: lic.id,
          priceCents: priceCents !== null && Number.isFinite(priceCents) ? priceCents : null,
          isEnabled: entry.isEnabled,
        };
      });

      const payload = {
        title,
        slug: slug || slugify(title),
        bpm: Number(bpm),
        musicalKey,
        genre,
        mood,
        tags: tagsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        durationSec: Number(durationSec),
        status,
        isFeatured,
        coverUrl,
        previewAudioUrl,
        untaggedMp3Key,
        wavKey,
        stemsZipKey,
        overrides: parsedOverrides,
      };

      const url = isEditing ? `/api/beats/${initialBeat!.id}` : '/api/beats';
      const method = isEditing ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Erro ao salvar beat.');
        setSaving(false);
        return;
      }

      router.push('/admin/beats');
      router.refresh();
    } catch {
      setError('Erro de conexão.');
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/beats"
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar aos beats</span>
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-white">
            {isEditing ? `Editar: ${initialBeat!.title}` : 'Publicar Novo Beat'}
          </h1>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-accent text-white text-sm font-bold hover:brightness-110 transition shadow-lg shadow-accent/25 disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Salvando...' : 'Salvar Beat'}</span>
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-300">
          {error}
        </div>
      )}

      {/* Metadata */}
      <div className="rounded-2xl bg-surface-900 border border-white/10 p-6 space-y-5">
        <h2 className="font-display font-bold text-base text-white">Informações do Beat</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Título *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!isEditing) setSlug(slugify(e.target.value));
              }}
              placeholder="Ex: Noite em Porto Alegre"
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-850 border border-white/10 text-sm text-white focus:outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Slug (URL)</label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
              placeholder="noite-em-porto-alegre"
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-850 border border-white/10 text-sm text-white font-mono focus:outline-none focus:border-accent"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">BPM *</label>
            <input
              type="number"
              required
              min={40}
              max={280}
              value={bpm}
              onChange={(e) => setBpm(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-850 border border-white/10 text-sm text-white focus:outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Tom (Key) *</label>
            <input
              type="text"
              required
              value={musicalKey}
              onChange={(e) => setMusicalKey(e.target.value)}
              placeholder="Cm"
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-850 border border-white/10 text-sm text-white focus:outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Gênero *</label>
            <input
              type="text"
              required
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              placeholder="Trap, Drill, Funk..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-850 border border-white/10 text-sm text-white focus:outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Duração (seg)</label>
            <input
              type="number"
              min={0}
              value={durationSec}
              onChange={(e) => setDurationSec(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-850 border border-white/10 text-sm text-white focus:outline-none focus:border-accent"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Vibe / Mood</label>
            <input
              type="text"
              value={mood}
              onChange={(e) => setMood(e.target.value)}
              placeholder="Dark, Agressivo, Melódico..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-850 border border-white/10 text-sm text-white focus:outline-none focus:border-accent"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              Tags (separadas por vírgula)
            </label>
            <input
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="trap, dark, 808, muhiitz"
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-850 border border-white/10 text-sm text-white focus:outline-none focus:border-accent"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as BeatStatus)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-850 border border-white/10 text-sm text-white focus:outline-none focus:border-accent"
            >
              <option value="published">Publicado na Loja</option>
              <option value="draft">Rascunho (oculto)</option>
              <option value="exclusive_sold">Exclusivo Vendido</option>
            </select>
          </div>

          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2.5 cursor-pointer text-sm text-zinc-200">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="w-4 h-4 accent-[rgb(var(--accent-rgb))]"
              />
              <span>Marcar beat como Destaque</span>
            </label>
          </div>
        </div>
      </div>

      {/* Media & Private Audio Files */}
      <div className="rounded-2xl bg-surface-900 border border-white/10 p-6 space-y-4">
        <div>
          <h2 className="font-display font-bold text-base text-white">Arquivos & Áudios</h2>
          <p className="text-xs text-zinc-400 mt-1">
            Capa e Preview ficam públicos no player. MP3 sem tag, WAV e Stems ZIP ficam no bucket privado e só liberam após compra confirmada.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FileUploader
            label="Capa do Beat (Imagem)"
            hint="Público • PNG, JPG, WEBP ou SVG"
            kind="cover"
            accept="image/*"
            value={coverUrl}
            onUploaded={setCoverUrl}
            returnMode="url"
          />

          <FileUploader
            label="Preview com Tag de Voz (Player)"
            hint="Público • MP3 ou WAV leve"
            kind="preview"
            accept="audio/*"
            value={previewAudioUrl}
            onUploaded={setPreviewAudioUrl}
            returnMode="url"
          />

          <FileUploader
            label="MP3 320kbps Sem Tag (Entrega)"
            hint="Privado • Liberado após pagamento"
            kind="mp3"
            accept="audio/mpeg,audio/*"
            value={untaggedMp3Key}
            onUploaded={setUntaggedMp3Key}
            returnMode="key"
          />

          <FileUploader
            label="WAV 24-bit Sem Tag (Entrega)"
            hint="Privado • Liberado nas licenças WAV+"
            kind="wav"
            accept="audio/wav,audio/*"
            value={wavKey}
            onUploaded={setWavKey}
            returnMode="key"
          />
        </div>

        <FileUploader
          label="Stems / Trackout (.ZIP)"
          hint="Privado • Pacote ZIP com pistas separadas"
          kind="stems"
          accept=".zip,application/zip,application/x-zip-compressed"
          value={stemsZipKey}
          onUploaded={setStemsZipKey}
          returnMode="key"
        />
      </div>

      {/* Per-beat license overrides */}
      <div className="rounded-2xl bg-surface-900 border border-white/10 p-6 space-y-4">
        <div>
          <h2 className="font-display font-bold text-base text-white">
            Preços por Licença (Opcional)
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Deixe o campo de preço vazio para usar o valor padrão configurado em Licenças.
          </p>
        </div>

        <div className="space-y-2.5">
          {licenses.map((lic) => {
            const ov = overrides[lic.id] || { priceReais: '', isEnabled: true };
            return (
              <div
                key={lic.id}
                className="p-3.5 rounded-xl bg-surface-850 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <label className="inline-flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ov.isEnabled}
                    onChange={(e) =>
                      setOverrides((prev) => ({
                        ...prev,
                        [lic.id]: { ...ov, isEnabled: e.target.checked },
                      }))
                    }
                    className="w-4 h-4 accent-[rgb(var(--accent-rgb))]"
                  />
                  <div>
                    <p className="text-sm font-bold text-white">{lic.name}</p>
                    <p className="text-xs text-zinc-400">
                      Padrão: {formatBRL(lic.priceCents)}
                    </p>
                  </div>
                </label>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-zinc-400">Preço custom (R$):</span>
                  <input
                    type="text"
                    value={ov.priceReais}
                    onChange={(e) =>
                      setOverrides((prev) => ({
                        ...prev,
                        [lic.id]: { ...ov, priceReais: e.target.value },
                      }))
                    }
                    placeholder={(lic.priceCents / 100).toFixed(2)}
                    className="w-28 px-3 py-1.5 rounded-lg bg-surface-900 border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-accent"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </form>
  );
}

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Save } from 'lucide-react';
import { FileUploader } from './FileUploader';
import type { SiteSettings } from '@/types';

export function SettingsClient({ initialSettings }: { initialSettings: SiteSettings }) {
  const router = useRouter();
  const [form, setForm] = useState<SiteSettings>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedOk(false);
    setError('');

    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { settings?: SiteSettings; error?: string };
      if (!res.ok || !data.settings) {
        setError(data.error || 'Erro ao salvar configurações.');
        return;
      }
      setForm(data.settings);
      setSavedOk(true);
      router.refresh();
    } catch {
      setError('Erro de conexão.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-white">
            Configurações do Site
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Personalize marca, banner promocional, textos da capa, cor de destaque e links das redes.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-accent text-white text-sm font-bold hover:brightness-110 transition shadow-lg shadow-accent/25"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Salvando...' : 'Salvar Alterações'}</span>
        </button>
      </div>

      {savedOk && (
        <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>Configurações salvas e aplicadas na loja!</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-300">
          {error}
        </div>
      )}

      <div className="rounded-2xl bg-surface-900 border border-white/10 p-6 space-y-4">
        <h2 className="font-display font-bold text-base text-white">Identidade & Visual</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Nome da Marca</label>
            <input
              type="text"
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-850 border border-white/10 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Tagline / Subtítulo</label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-850 border border-white/10 text-sm text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
            Cor de Destaque (Accent)
          </label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={form.accentColor}
              onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
              className="w-12 h-10 rounded-lg bg-surface-850 border border-white/10 cursor-pointer"
            />
            <input
              type="text"
              value={form.accentColor}
              onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
              className="w-32 px-3 py-2 rounded-xl bg-surface-850 border border-white/10 text-xs text-white font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <FileUploader
            label="Logo (opcional)"
            hint="PNG/SVG transparente"
            kind="site"
            accept="image/*"
            value={form.logoUrl}
            onUploaded={(url) => setForm({ ...form, logoUrl: url })}
            returnMode="url"
          />
          <FileUploader
            label="Imagem de Fundo do Hero"
            hint="Banner principal da loja"
            kind="site"
            accept="image/*"
            value={form.heroImageUrl}
            onUploaded={(url) => setForm({ ...form, heroImageUrl: url })}
            returnMode="url"
          />
        </div>
      </div>

      <div className="rounded-2xl bg-surface-900 border border-white/10 p-6 space-y-4">
        <h2 className="font-display font-bold text-base text-white">Banner Promocional & Capa</h2>

        <label className="inline-flex items-center gap-2.5 text-sm text-zinc-200 cursor-pointer">
          <input
            type="checkbox"
            checked={form.promoBannerActive}
            onChange={(e) => setForm({ ...form, promoBannerActive: e.target.checked })}
          />
          <span>Exibir barra de aviso promocional no topo do site</span>
        </label>

        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
            Texto da Barra Promocional
          </label>
          <input
            type="text"
            value={form.promoBannerText}
            onChange={(e) => setForm({ ...form, promoBannerText: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-surface-850 border border-white/10 text-sm text-white"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Título do Hero</label>
          <input
            type="text"
            value={form.heroTitle}
            onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-surface-850 border border-white/10 text-sm text-white"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Subtítulo do Hero</label>
          <textarea
            rows={2}
            value={form.heroSubtitle}
            onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-surface-850 border border-white/10 text-sm text-white"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Bio do Produtor</label>
          <textarea
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-surface-850 border border-white/10 text-sm text-white"
          />
        </div>
      </div>

      <div className="rounded-2xl bg-surface-900 border border-white/10 p-6 space-y-4">
        <h2 className="font-display font-bold text-base text-white">Redes Sociais & Contato</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Instagram URL</label>
            <input
              type="text"
              value={form.instagramUrl}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-850 border border-white/10 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">YouTube URL</label>
            <input
              type="text"
              value={form.youtubeUrl}
              onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-850 border border-white/10 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Spotify URL</label>
            <input
              type="text"
              value={form.spotifyUrl}
              onChange={(e) => setForm({ ...form, spotifyUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-850 border border-white/10 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              WhatsApp (somente dígitos com DDI)
            </label>
            <input
              type="text"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-850 border border-white/10 text-sm text-white"
            />
          </div>
        </div>
      </div>
    </form>
  );
}

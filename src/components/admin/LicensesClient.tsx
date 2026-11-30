'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Crown, Edit3, Plus, Save, Trash2, X } from 'lucide-react';
import { formatBRL, slugify } from '@/lib/format';
import type { LicenseTier } from '@/types';

export function LicensesClient({ initialLicenses }: { initialLicenses: LicenseTier[] }) {
  const router = useRouter();
  const [licenses, setLicenses] = useState(initialLicenses);
  const [editing, setEditing] = useState<Partial<LicenseTier> | null>(null);
  const [priceReais, setPriceReais] = useState('');
  const [featuresText, setFeaturesText] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const openNew = () => {
    setEditing({
      name: '',
      slug: '',
      description: '',
      priceCents: 9990,
      deliversMp3: true,
      deliversWav: false,
      deliversStems: false,
      isExclusive: false,
      features: [],
      sortOrder: licenses.length + 1,
      isActive: true,
    });
    setPriceReais('99.90');
    setFeaturesText('Arquivo MP3 sem tag\nUso não-exclusivo');
    setError('');
  };

  const openEdit = (lic: LicenseTier) => {
    setEditing({ ...lic });
    setPriceReais((lic.priceCents / 100).toFixed(2));
    setFeaturesText(lic.features.join('\n'));
    setError('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError('');

    try {
      const cents = Math.round(Number(priceReais.replace(',', '.')) * 100);
      if (!Number.isFinite(cents) || cents < 0) {
        setError('Preço inválido.');
        setSaving(false);
        return;
      }

      const payload = {
        name: editing.name,
        slug: editing.slug || slugify(editing.name || ''),
        description: editing.description || '',
        priceCents: cents,
        deliversMp3: Boolean(editing.deliversMp3),
        deliversWav: Boolean(editing.deliversWav),
        deliversStems: Boolean(editing.deliversStems),
        isExclusive: Boolean(editing.isExclusive),
        features: featuresText
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
        sortOrder: Number(editing.sortOrder ?? 10),
        isActive: editing.isActive ?? true,
      };

      const isEdit = Boolean(editing.id);
      const res = await fetch(isEdit ? `/api/licenses/${editing.id}` : '/api/licenses', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { license?: LicenseTier; error?: string };
      if (!res.ok || !data.license) {
        setError(data.error || 'Erro ao salvar licença.');
        setSaving(false);
        return;
      }

      if (isEdit) {
        setLicenses((prev) =>
          prev
            .map((l) => (l.id === data.license!.id ? data.license! : l))
            .sort((a, b) => a.sortOrder - b.sortOrder)
        );
      } else {
        setLicenses((prev) => [...prev, data.license!].sort((a, b) => a.sortOrder - b.sortOrder));
      }
      setEditing(null);
      router.refresh();
    } catch {
      setError('Erro de conexão.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (lic: LicenseTier) => {
    if (!confirm(`Excluir a licença "${lic.name}"?`)) return;
    const res = await fetch(`/api/licenses/${lic.id}`, { method: 'DELETE' });
    if (res.ok) {
      setLicenses((prev) => prev.filter((l) => l.id !== lic.id));
      router.refresh();
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-white">Licenças</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Configure os planos exibidos na loja, valores base e quais formatos cada licença entrega.
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent text-white text-sm font-bold hover:brightness-110 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Nova Licença</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {licenses.map((lic) => (
          <div
            key={lic.id}
            className="rounded-2xl bg-surface-900 border border-white/10 p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
                    <span>{lic.name}</span>
                    {lic.isExclusive && <Crown className="w-4 h-4 text-amber-400" />}
                  </h3>
                  <p className="font-display font-black text-xl text-accent mt-1">
                    {formatBRL(lic.priceCents)}
                  </p>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                    lic.isActive
                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                      : 'bg-zinc-500/15 text-zinc-400 border-zinc-500/30'
                  }`}
                >
                  {lic.isActive ? 'Ativa' : 'Inativa'}
                </span>
              </div>

              <p className="text-xs text-zinc-400 mt-2">{lic.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                {lic.deliversMp3 && (
                  <span className="px-2 py-0.5 rounded bg-white/5 text-zinc-200">MP3</span>
                )}
                {lic.deliversWav && (
                  <span className="px-2 py-0.5 rounded bg-white/5 text-zinc-200">WAV</span>
                )}
                {lic.deliversStems && (
                  <span className="px-2 py-0.5 rounded bg-white/5 text-zinc-200">STEMS ZIP</span>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => openEdit(lic)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-zinc-200"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Editar</span>
              </button>
              <button
                type="button"
                onClick={() => handleDelete(lic)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-400"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-surface-900 border border-white/15 p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-white">
                {editing.id ? 'Editar Licença' : 'Nova Licença'}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Nome *</label>
                <input
                  type="text"
                  required
                  value={editing.name || ''}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-surface-850 border border-white/10 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Preço (R$) *</label>
                <input
                  type="text"
                  required
                  value={priceReais}
                  onChange={(e) => setPriceReais(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-surface-850 border border-white/10 text-sm text-white font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">Descrição</label>
              <input
                type="text"
                value={editing.description || ''}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-surface-850 border border-white/10 text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs text-zinc-200">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(editing.deliversMp3)}
                  onChange={(e) => setEditing({ ...editing, deliversMp3: e.target.checked })}
                />
                <span>Entrega MP3</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(editing.deliversWav)}
                  onChange={(e) => setEditing({ ...editing, deliversWav: e.target.checked })}
                />
                <span>Entrega WAV</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(editing.deliversStems)}
                  onChange={(e) => setEditing({ ...editing, deliversStems: e.target.checked })}
                />
                <span>Entrega Stems ZIP</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(editing.isExclusive)}
                  onChange={(e) => setEditing({ ...editing, isExclusive: e.target.checked })}
                />
                <span>Licença Exclusiva</span>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Ordem</label>
                <input
                  type="number"
                  value={editing.sortOrder ?? 1}
                  onChange={(e) => setEditing({ ...editing, sortOrder: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-surface-850 border border-white/10 text-sm text-white"
                />
              </div>
              <label className="flex items-end pb-2 gap-2 text-xs text-zinc-200">
                <input
                  type="checkbox"
                  checked={editing.isActive ?? true}
                  onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                />
                <span>Ativa na loja</span>
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                Benefícios / Direitos (1 por linha)
              </label>
              <textarea
                rows={4}
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-surface-850 border border-white/10 text-xs text-white"
              />
            </div>

            {error && <p className="text-xs text-rose-400">{error}</p>}

            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-accent text-white text-sm font-bold"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Salvando...' : 'Salvar Licença'}</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

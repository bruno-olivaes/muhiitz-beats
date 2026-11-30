'use client';

import { useRef, useState } from 'react';
import { CheckCircle2, Upload } from 'lucide-react';
import type { UploadKind } from '@/lib/storage';

export function FileUploader({
  label,
  hint,
  kind,
  accept,
  value,
  onUploaded,
  returnMode = 'url',
}: {
  label: string;
  hint?: string;
  kind: UploadKind;
  accept: string;
  value: string;
  onUploaded: (value: string) => void;
  returnMode?: 'url' | 'key';
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setProgress(5);

    try {
      const presignRes = await fetch('/api/upload/presign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind,
          filename: file.name,
          contentType: file.type || 'application/octet-stream',
        }),
      });
      const target = (await presignRes.json()) as {
        uploadUrl?: string;
        key?: string;
        publicUrl?: string | null;
        error?: string;
      };
      if (!presignRes.ok || !target.uploadUrl || !target.key) {
        throw new Error(target.error || 'Erro ao gerar URL de upload.');
      }

      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('PUT', target.uploadUrl!);
        xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
        xhr.upload.onprogress = (evt) => {
          if (evt.lengthComputable) {
            setProgress(Math.round((evt.loaded / evt.total) * 100));
          }
        };
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve();
          } else {
            reject(new Error(`Falha no upload (HTTP ${xhr.status}).`));
          }
        };
        xhr.onerror = () => reject(new Error('Erro de rede durante upload.'));
        xhr.send(file);
      });

      const finalValue =
        returnMode === 'url' ? target.publicUrl || target.key : target.key;
      onUploaded(finalValue);
      setProgress(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha no upload.');
      setProgress(null);
    } finally {
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="rounded-xl bg-surface-850 border border-white/10 p-3.5 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold text-white">{label}</p>
          {hint && <p className="text-[11px] text-zinc-400">{hint}</p>}
        </div>

        <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-accent text-xs font-bold text-white transition shrink-0">
          <Upload className="w-3.5 h-3.5" />
          <span>Enviar Arquivo</span>
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      </div>

      {progress !== null && (
        <div className="space-y-1">
          <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-accent transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-[11px] text-zinc-400">Enviando... {progress}%</p>
        </div>
      )}

      {value && (
        <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 truncate">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate font-mono">{value}</span>
        </div>
      )}

      {error && <p className="text-[11px] text-rose-400">{error}</p>}
    </div>
  );
}

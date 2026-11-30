'use client';

import { Sparkles, X } from 'lucide-react';
import { useState } from 'react';

export function PromoBanner({
  active,
  text,
}: {
  active: boolean;
  text: string;
}) {
  const [dismissed, setDismissed] = useState(false);

  if (!active || !text || dismissed) return null;

  return (
    <div className="relative bg-accent text-white text-xs sm:text-sm font-semibold tracking-wide px-8 py-2 text-center">
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2">
        <Sparkles className="w-3.5 h-3.5 shrink-0" />
        <span>{text}</span>
      </div>
      <button
        type="button"
        aria-label="Fechar aviso"
        onClick={() => setDismissed(true)}
        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-black/20 transition"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

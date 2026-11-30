'use client';

import Link from 'next/link';
import { Disc3, ShieldCheck, ShoppingBag, User } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import type { SiteSettings, UserProfile } from '@/types';

export function Navbar({
  settings,
  user,
}: {
  settings: SiteSettings;
  user: UserProfile | null;
}) {
  const { items, openDrawer } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-surface-950/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 group">
          {settings.logoUrl ? (
            <img
              src={settings.logoUrl}
              alt={settings.brandName}
              className="h-9 w-auto object-contain"
            />
          ) : (
            <div className="w-9 h-9 rounded-lg bg-accent flex items-center justify-center shadow-lg shadow-accent/25 group-hover:scale-105 transition">
              <Disc3 className="w-5 h-5 text-white" />
            </div>
          )}
          <div>
            <span className="font-display font-black text-lg tracking-wider text-white block leading-none">
              {settings.brandName}
            </span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-400">
              BEATS STORE
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-300">
          <Link href="/#catalogo" className="hover:text-white transition">
            Catálogo
          </Link>
          <Link href="/#licencas" className="hover:text-white transition">
            Licenças
          </Link>
          <Link href="/#sobre" className="hover:text-white transition">
            Sobre & Serviços
          </Link>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          {user?.role === 'admin' && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent/15 border border-accent/40 text-accent text-xs font-semibold hover:bg-accent hover:text-white transition"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Painel ADM</span>
            </Link>
          )}

          <Link
            href={user ? '/conta' : '/login'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-zinc-200 text-xs sm:text-sm font-medium hover:bg-white/10 transition"
          >
            <User className="w-4 h-4" />
            <span>{user ? user.artistName || user.fullName || 'Minha Conta' : 'Entrar'}</span>
          </Link>

          <button
            type="button"
            onClick={openDrawer}
            className="relative inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-accent text-white text-xs sm:text-sm font-semibold hover:brightness-110 transition shadow-md shadow-accent/25"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Carrinho</span>
            {items.length > 0 && (
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-black/50 text-white text-xs font-bold">
                {items.length}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

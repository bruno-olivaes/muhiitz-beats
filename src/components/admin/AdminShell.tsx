'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Disc3,
  ExternalLink,
  FileBadge2,
  LayoutDashboard,
  LogOut,
  Menu,
  Music,
  Receipt,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { UserProfile } from '@/types';

const NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/beats', label: 'Beats', icon: Music },
  { href: '/admin/licencas', label: 'Licenças', icon: FileBadge2 },
  { href: '/admin/promocoes', label: 'Combos & Cupons', icon: Sparkles },
  { href: '/admin/pedidos', label: 'Pedidos', icon: Receipt },
  { href: '/admin/configuracoes', label: 'Configurações do Site', icon: Settings },
];

export function AdminShell({
  user,
  isProductionConnected,
  brandName,
  children,
}: {
  user: UserProfile;
  isProductionConnected: boolean;
  brandName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  const navContent = (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-accent flex items-center justify-center">
            <Disc3 className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-display font-black text-sm text-white tracking-wider">
              {brandName}
            </p>
            <p className="text-[10px] uppercase tracking-widest text-accent font-bold">
              Painel ADM
            </p>
          </div>
        </div>

        <div className="mt-3">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
              isProductionConnected
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isProductionConnected ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            {isProductionConnected ? 'Produção Conectada' : 'Modo Local Demo'}
          </span>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === '/admin'
              ? pathname === '/admin'
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                active
                  ? 'bg-accent text-white shadow-md shadow-accent/20'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-2">
        <Link
          href="/"
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-zinc-200 hover:bg-white/10 transition"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>Ver Loja</span>
        </Link>

        <div className="flex items-center justify-between pt-2 text-xs text-zinc-400">
          <span className="truncate">{user.email}</span>
          <button
            type="button"
            onClick={handleLogout}
            title="Sair"
            className="p-1.5 rounded-lg hover:bg-white/10 hover:text-white transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface-950 flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <div className="lg:hidden flex items-center justify-between px-4 h-14 border-b border-white/10 bg-surface-900">
        <span className="font-display font-black text-sm text-white">
          {brandName} • ADM
        </span>
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-lg text-zinc-300 hover:bg-white/10"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar Desktop */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-white/10 bg-surface-900/90 sticky top-0 h-screen">
        {navContent}
      </aside>

      {/* Sidebar Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex bg-black/75" onClick={() => setMobileOpen(false)}>
          <aside
            className="w-64 bg-surface-900 border-r border-white/10 h-full"
            onClick={(e) => e.stopPropagation()}
          >
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-8 pb-28">{children}</main>
    </div>
  );
}

import Link from 'next/link';
import { Crown, DollarSign, Music, Play, Plus, Receipt, TrendingUp } from 'lucide-react';
import { getDashboardStats } from '@/lib/db';
import { formatBRL } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();

  const cards = [
    {
      label: 'Faturamento Total',
      value: formatBRL(stats.totalRevenueCents),
      sub: `${stats.paidOrdersCount} pedidos pagos`,
      icon: DollarSign,
    },
    {
      label: 'Faturamento do Mês',
      value: formatBRL(stats.monthlyRevenueCents),
      sub: `Ticket médio: ${formatBRL(stats.averageTicketCents)}`,
      icon: TrendingUp,
    },
    {
      label: 'Beats Publicados',
      value: String(stats.publishedBeatsCount),
      sub: `${stats.exclusiveSoldCount} exclusivas vendidas`,
      icon: Music,
    },
    {
      label: 'Total de Plays',
      value: stats.totalPlays.toLocaleString('pt-BR'),
      sub: `${stats.pendingOrdersCount} pedidos pendentes`,
      icon: Play,
    },
  ];

  return (
    <div className="space-y-8 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-white">
            Dashboard
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Visão geral de vendas, catálogo e desempenho da loja.
          </p>
        </div>

        <Link
          href="/admin/beats/novo"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent text-white text-sm font-bold hover:brightness-110 transition shadow-lg shadow-accent/25"
        >
          <Plus className="w-4 h-4" />
          <span>Publicar Novo Beat</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl bg-surface-900 border border-white/10 p-5 space-y-2"
            >
              <div className="flex items-center justify-between text-zinc-400">
                <span className="text-xs font-semibold uppercase tracking-wider">
                  {card.label}
                </span>
                <Icon className="w-4 h-4 text-accent" />
              </div>
              <p className="font-display text-2xl font-black text-white">{card.value}</p>
              <p className="text-xs text-zinc-500">{card.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="rounded-2xl bg-surface-900 border border-white/10 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-base text-white flex items-center gap-2">
              <Receipt className="w-4 h-4 text-accent" />
              <span>Pedidos Recentes</span>
            </h2>
            <Link href="/admin/pedidos" className="text-xs text-accent hover:underline">
              Ver todos
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <p className="text-xs text-zinc-500 py-8 text-center">Nenhum pedido registrado ainda.</p>
          ) : (
            <div className="space-y-2.5">
              {stats.recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="p-3 rounded-xl bg-surface-850 border border-white/5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-white truncate">{order.buyerName}</p>
                    <p className="text-zinc-400 truncate">
                      {order.items.map((i) => `${i.beatTitle} (${i.licenseName})`).join(', ')}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-white">{formatBRL(order.totalCents)}</p>
                    <span
                      className={`text-[10px] font-bold uppercase ${
                        order.status === 'paid'
                          ? 'text-emerald-400'
                          : order.status === 'pending'
                            ? 'text-amber-300'
                            : 'text-zinc-400'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Beats */}
        <div className="rounded-2xl bg-surface-900 border border-white/10 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-base text-white flex items-center gap-2">
              <Play className="w-4 h-4 text-accent" />
              <span>Beats Mais Tocados</span>
            </h2>
            <Link href="/admin/beats" className="text-xs text-accent hover:underline">
              Gerenciar beats
            </Link>
          </div>

          <div className="space-y-2.5">
            {stats.topBeats.map((beat) => (
              <Link
                key={beat.id}
                href={`/admin/beats/${beat.id}`}
                className="p-3 rounded-xl bg-surface-850 border border-white/5 hover:border-white/15 flex items-center justify-between gap-3 text-xs transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={beat.coverUrl || '/demo-covers/zona-sul-404.svg'}
                    alt={beat.title}
                    className="w-10 h-10 rounded-lg object-cover border border-white/10 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-semibold text-white truncate flex items-center gap-1.5">
                      {beat.title}
                      {beat.status === 'exclusive_sold' && (
                        <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      )}
                    </p>
                    <p className="text-zinc-400">
                      {beat.genre} • {beat.bpm} BPM
                    </p>
                  </div>
                </div>
                <span className="font-mono font-bold text-zinc-200 shrink-0">
                  {beat.playsCount} plays
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

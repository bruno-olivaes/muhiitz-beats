import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Download, FileArchive, FileAudio, ShieldCheck, ShoppingBag } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth/guard';
import { getSiteSettings, listOrders } from '@/lib/db';
import { formatBRL } from '@/lib/format';
import { Navbar } from '@/components/storefront/Navbar';
import { LogoutButton } from '@/components/storefront/LogoutButton';

export const dynamic = 'force-dynamic';

const STATUS_LABEL: Record<string, { label: string; cls: string }> = {
  paid: { label: 'Pago', cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
  pending: { label: 'Pendente', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  cancelled: { label: 'Cancelado', cls: 'bg-rose-500/15 text-rose-400 border-rose-500/30' },
  refunded: { label: 'Estornado', cls: 'bg-zinc-500/15 text-zinc-300 border-zinc-500/30' },
};

export default async function CustomerAccountPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login?next=/conta');
  }

  const [settings, orders] = await Promise.all([
    getSiteSettings(),
    listOrders({ userId: user.id, email: user.email }),
  ]);

  return (
    <div className="min-h-screen bg-surface-950 pb-28">
      <Navbar settings={settings} user={user} />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <p className="text-xs uppercase tracking-widest text-accent font-bold">
              Área do Cliente
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-black text-white mt-1">
              {user.artistName || user.fullName || user.email}
            </h1>
            <p className="text-xs text-zinc-400 mt-1">{user.email}</p>
          </div>

          <div className="flex items-center gap-2.5">
            {user.role === 'admin' && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-accent text-white text-xs font-bold"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Ir para Painel ADM</span>
              </Link>
            )}
            <LogoutButton />
          </div>
        </div>

        <section className="space-y-4">
          <h2 className="font-display font-bold text-lg text-white">
            Meus Pedidos & Downloads ({orders.length})
          </h2>

          {orders.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-surface-900 border border-white/10">
              <ShoppingBag className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
              <p className="text-zinc-300 font-semibold">Você ainda não comprou nenhum beat.</p>
              <Link
                href="/"
                className="mt-4 inline-block px-5 py-2.5 rounded-xl bg-accent text-white text-sm font-bold"
              >
                Explorar Catálogo
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const st = STATUS_LABEL[order.status] || STATUS_LABEL.pending;
                return (
                  <div
                    key={order.id}
                    className="rounded-2xl bg-surface-900 border border-white/10 p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
                      <div>
                        <span className="text-xs font-mono text-zinc-400">#{order.id}</span>
                        <p className="text-xs text-zinc-500 mt-0.5">
                          {new Date(order.createdAt).toLocaleString('pt-BR')}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`px-2.5 py-1 rounded-full border text-xs font-bold ${st.cls}`}
                        >
                          {st.label}
                        </span>
                        <span className="font-display font-black text-white">
                          {formatBRL(order.totalCents)}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="p-3.5 rounded-xl bg-surface-850 border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <p className="font-bold text-sm text-white">{item.beatTitle}</p>
                            <p className="text-xs text-zinc-400">
                              {item.licenseName}
                              {item.isFreeFromDeal ? ' • Grátis no Combo' : ''}
                            </p>
                          </div>

                          {order.status === 'paid' ? (
                            <div className="flex flex-wrap gap-2">
                              {item.deliversMp3 && (
                                <a
                                  href={`/api/downloads/${order.id}/${item.id}/mp3`}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-accent text-xs font-bold text-white transition"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  <span>MP3</span>
                                </a>
                              )}
                              {item.deliversWav && (
                                <a
                                  href={`/api/downloads/${order.id}/${item.id}/wav`}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-accent text-xs font-bold text-white transition"
                                >
                                  <FileAudio className="w-3.5 h-3.5" />
                                  <span>WAV</span>
                                </a>
                              )}
                              {item.deliversStems && (
                                <a
                                  href={`/api/downloads/${order.id}/${item.id}/stems`}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-accent text-xs font-bold text-white transition"
                                >
                                  <FileArchive className="w-3.5 h-3.5" />
                                  <span>STEMS</span>
                                </a>
                              )}
                            </div>
                          ) : (
                            <span className="text-xs text-zinc-500">
                              Download bloqueado até pagamento
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

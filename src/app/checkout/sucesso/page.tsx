import Link from 'next/link';
import { CheckCircle2, Clock, Download, FileArchive, FileAudio, Home } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth/guard';
import { getOrderById } from '@/lib/db';
import { formatBRL } from '@/lib/format';
import { signReceiptToken } from '@/lib/auth/session';
import { ClearCartOnSuccess } from '@/components/storefront/ClearCartOnSuccess';

export const dynamic = 'force-dynamic';

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string; token?: string; pending?: string }>;
}) {
  const { orderId, token } = await searchParams;
  const user = await getCurrentUser();
  const order = orderId ? await getOrderById(orderId) : null;

  const validToken = order && token && token === signReceiptToken(order.id);
  const isOwner =
    order &&
    user &&
    (user.role === 'admin' ||
      order.userId === user.id ||
      order.buyerEmail.toLowerCase() === user.email.toLowerCase());

  const canAccessOrder = Boolean(order && (validToken || isOwner));
  const tokenQuery = token ? `?token=${encodeURIComponent(token)}` : '';

  return (
    <div className="min-h-screen bg-surface-950 py-14 px-4 pb-28">
      <ClearCartOnSuccess />
      <div className="max-w-2xl mx-auto">
        {!order || !canAccessOrder ? (
          <div className="rounded-2xl bg-surface-900 border border-white/10 p-8 text-center">
            <h1 className="font-display font-bold text-xl text-white">Pedido recebido</h1>
            <p className="text-sm text-zinc-400 mt-2">
              Acesse sua conta para acompanhar o status e baixar seus arquivos.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/conta"
                className="px-5 py-2.5 rounded-xl bg-accent text-white text-sm font-bold"
              >
                Minha Conta
              </Link>
              <Link
                href="/"
                className="px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-zinc-200 text-sm font-semibold"
              >
                Voltar à Loja
              </Link>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-surface-900 border border-white/10 p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-center gap-3">
              {order.status === 'paid' ? (
                <CheckCircle2 className="w-9 h-9 text-emerald-400 shrink-0" />
              ) : (
                <Clock className="w-9 h-9 text-amber-400 shrink-0" />
              )}
              <div>
                <p className="text-xs uppercase tracking-widest text-zinc-400">
                  Pedido #{order.id}
                </p>
                <h1 className="font-display font-black text-2xl text-white">
                  {order.status === 'paid'
                    ? 'Pagamento confirmado! Downloads liberados'
                    : 'Aguardando confirmação do pagamento'}
                </h1>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-surface-950 border border-white/10 text-sm flex flex-wrap justify-between gap-2">
              <span className="text-zinc-400">
                Comprador: <strong className="text-white">{order.buyerName}</strong> ({order.buyerEmail})
              </span>
              <span className="font-display font-bold text-white">
                Total: {formatBRL(order.totalCents)}
              </span>
            </div>

            <div className="space-y-3">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl bg-surface-850 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-bold text-white">{item.beatTitle}</p>
                    <p className="text-xs text-zinc-400">{item.licenseName}</p>
                  </div>

                  {order.status === 'paid' ? (
                    <div className="flex flex-wrap gap-2">
                      {item.deliversMp3 && (
                        <a
                          href={`/api/downloads/${order.id}/${item.id}/mp3${tokenQuery}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-accent text-xs font-bold text-white transition"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>MP3</span>
                        </a>
                      )}
                      {item.deliversWav && (
                        <a
                          href={`/api/downloads/${order.id}/${item.id}/wav${tokenQuery}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-accent text-xs font-bold text-white transition"
                        >
                          <FileAudio className="w-3.5 h-3.5" />
                          <span>WAV</span>
                        </a>
                      )}
                      {item.deliversStems && (
                        <a
                          href={`/api/downloads/${order.id}/${item.id}/stems${tokenQuery}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-accent text-xs font-bold text-white transition"
                        >
                          <FileArchive className="w-3.5 h-3.5" />
                          <span>STEMS ZIP</span>
                        </a>
                      )}
                    </div>
                  ) : (
                    <span className="text-xs text-amber-300">
                      Liberado assim que o Pix/Cartão compensar.
                    </span>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-wrap gap-3 justify-between">
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-zinc-200 hover:bg-white/10 transition"
              >
                <Home className="w-4 h-4" />
                <span>Voltar à Loja</span>
              </Link>
              <Link
                href="/conta"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent text-white text-xs font-bold hover:brightness-110 transition"
              >
                <span>Ver Meus Pedidos em /conta</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

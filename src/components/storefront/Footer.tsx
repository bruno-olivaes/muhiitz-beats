import { Instagram, Mail, MessageCircle, Music2, Youtube } from 'lucide-react';
import type { SiteSettings } from '@/types';

export function Footer({ settings }: { settings: SiteSettings }) {
  const whatsappLink = settings.whatsappNumber
    ? `https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}`
    : '';

  return (
    <footer id="sobre" className="border-t border-white/10 bg-surface-950 pb-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h3 className="font-display text-xl font-black text-white tracking-wider">
            {settings.brandName}
          </h3>
          <p className="text-xs uppercase tracking-widest text-accent mt-1">
            {settings.tagline}
          </p>
          <p className="text-sm text-zinc-400 mt-3 leading-relaxed">{settings.bio}</p>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-300 mb-3">
            Serviços & Exclusivas
          </h4>
          <ul className="space-y-2 text-sm text-zinc-400">
            <li>• Produção de Beats Sob Encomenda</li>
            <li>• Mixagem & Masterização de Voz</li>
            <li>• Negociação de Licenças Exclusivas</li>
            <li>• Liberação automática via Pix e Cartão</li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-300 mb-3">
            Redes & Contato direto
          </h4>
          <div className="flex flex-wrap gap-2.5">
            {settings.instagramUrl && (
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/5 border border-white/10 text-xs font-semibold text-zinc-200 hover:border-accent hover:text-white transition"
              >
                <Instagram className="w-4 h-4 text-accent" />
                <span>Instagram</span>
              </a>
            )}
            {settings.youtubeUrl && (
              <a
                href={settings.youtubeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/5 border border-white/10 text-xs font-semibold text-zinc-200 hover:border-accent hover:text-white transition"
              >
                <Youtube className="w-4 h-4 text-accent" />
                <span>YouTube</span>
              </a>
            )}
            {settings.spotifyUrl && (
              <a
                href={settings.spotifyUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/5 border border-white/10 text-xs font-semibold text-zinc-200 hover:border-accent hover:text-white transition"
              >
                <Music2 className="w-4 h-4 text-accent" />
                <span>Spotify</span>
              </a>
            )}
            {whatsappLink && (
              <a
                href={whatsappLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
            )}
            {settings.contactEmail && (
              <a
                href={`mailto:${settings.contactEmail}`}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/5 border border-white/10 text-xs font-semibold text-zinc-200 hover:border-accent transition"
              >
                <Mail className="w-4 h-4 text-zinc-400" />
                <span>{settings.contactEmail}</span>
              </a>
            )}
          </div>
          <p className="text-xs text-zinc-600 mt-6">
            © {new Date().getFullYear()} {settings.brandName}. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}

import type { Metadata } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { getSiteSettings } from '@/lib/db';
import { hexToRgbTriplet } from '@/lib/format';
import { PlayerProvider } from '@/context/PlayerContext';
import { CartProvider } from '@/context/CartContext';
import { GlobalPlayer } from '@/components/storefront/GlobalPlayer';
import { CartDrawer } from '@/components/storefront/CartDrawer';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space',
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: settings.seoTitle || `${settings.brandName} Beats`,
    description: settings.seoDescription || settings.heroSubtitle,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();
  const accentRgb = hexToRgbTriplet(settings.accentColor);

  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} ${spaceGrotesk.variable}`}
      style={{ ['--accent-rgb' as string]: accentRgb }}
    >
      <body className="font-sans antialiased bg-surface-950 text-zinc-100 selection:bg-accent selection:text-white">
        <PlayerProvider>
          <CartProvider>
            {children}
            <CartDrawer />
            <GlobalPlayer />
          </CartProvider>
        </PlayerProvider>
      </body>
    </html>
  );
}

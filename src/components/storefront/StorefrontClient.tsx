'use client';

import { useEffect, useMemo, useState } from 'react';
import { useCart } from '@/context/CartContext';
import { PromoBanner } from './PromoBanner';
import { Navbar } from './Navbar';
import { HeroSection } from './HeroSection';
import { BeatCatalog } from './BeatCatalog';
import { LicensingSection } from './LicensingSection';
import { LicenseModal } from './LicenseModal';
import { Footer } from './Footer';
import type { Beat, BulkDeal, LicenseTier, SiteSettings, UserProfile } from '@/types';

export function StorefrontClient({
  settings,
  user,
  beats,
  licenses,
  bulkDeals,
}: {
  settings: SiteSettings;
  user: UserProfile | null;
  beats: Beat[];
  licenses: LicenseTier[];
  bulkDeals: BulkDeal[];
}) {
  const { syncCatalog } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('Todos');
  const [modalBeat, setModalBeat] = useState<Beat | null>(null);

  useEffect(() => {
    syncCatalog(beats, licenses, bulkDeals);
  }, [beats, licenses, bulkDeals, syncCatalog]);

  const genres = useMemo(
    () => Array.from(new Set(beats.map((b) => b.genre).filter(Boolean))),
    [beats]
  );

  return (
    <div className="min-h-screen flex flex-col bg-surface-950">
      <PromoBanner active={settings.promoBannerActive} text={settings.promoBannerText} />
      <Navbar settings={settings} user={user} />

      <main className="flex-1">
        <HeroSection
          settings={settings}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          genres={genres}
          selectedGenre={selectedGenre}
          onSelectGenre={setSelectedGenre}
        />

        <BeatCatalog
          beats={beats}
          licenses={licenses}
          searchQuery={searchQuery}
          selectedGenre={selectedGenre}
          onSelectLicense={(beat) => setModalBeat(beat)}
        />

        <LicensingSection licenses={licenses} bulkDeals={bulkDeals} />
      </main>

      <Footer settings={settings} />

      <LicenseModal
        beat={modalBeat}
        licenses={licenses}
        bulkDeals={bulkDeals}
        onClose={() => setModalBeat(null)}
      />
    </div>
  );
}

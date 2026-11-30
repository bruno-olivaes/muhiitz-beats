import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth/guard';
import { getBeatBySlug, getSiteSettings, listBulkDeals, listLicenses } from '@/lib/db';
import { BeatDetailClient } from '@/components/storefront/BeatDetailClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [beat, settings] = await Promise.all([getBeatBySlug(slug), getSiteSettings()]);
  if (!beat) return { title: settings.brandName };
  return {
    title: `${beat.title} (${beat.bpm} BPM) | ${settings.brandName}`,
    description: `Ouça e licencie o beat "${beat.title}" (${beat.genre}, ${beat.bpm} BPM, ${beat.musicalKey}) produzido por ${settings.brandName}.`,
  };
}

export default async function BeatDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [beat, licenses, bulkDeals, settings, user] = await Promise.all([
    getBeatBySlug(slug),
    listLicenses(true),
    listBulkDeals(true),
    getSiteSettings(),
    getCurrentUser(),
  ]);

  if (!beat) notFound();

  return (
    <BeatDetailClient
      beat={beat}
      licenses={licenses}
      bulkDeals={bulkDeals}
      settings={settings}
      user={user}
    />
  );
}

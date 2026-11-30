import { getCurrentUser } from '@/lib/auth/guard';
import { getSiteSettings, listBeats, listBulkDeals, listLicenses } from '@/lib/db';
import { StorefrontClient } from '@/components/storefront/StorefrontClient';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [settings, user, beats, licenses, bulkDeals] = await Promise.all([
    getSiteSettings(),
    getCurrentUser(),
    listBeats(false),
    listLicenses(true),
    listBulkDeals(true),
  ]);

  return (
    <StorefrontClient
      settings={settings}
      user={user}
      beats={beats}
      licenses={licenses}
      bulkDeals={bulkDeals}
    />
  );
}

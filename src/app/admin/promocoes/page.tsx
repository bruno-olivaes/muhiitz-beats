import { listBulkDeals, listCoupons, listLicenses } from '@/lib/db';
import { PromotionsClient } from '@/components/admin/PromotionsClient';

export const dynamic = 'force-dynamic';

export default async function AdminPromotionsPage() {
  const [deals, coupons, licenses] = await Promise.all([
    listBulkDeals(false),
    listCoupons(),
    listLicenses(false),
  ]);

  return (
    <PromotionsClient
      initialDeals={deals}
      initialCoupons={coupons}
      licenses={licenses}
    />
  );
}

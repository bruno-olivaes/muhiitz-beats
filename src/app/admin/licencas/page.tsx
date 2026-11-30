import { listLicenses } from '@/lib/db';
import { LicensesClient } from '@/components/admin/LicensesClient';

export const dynamic = 'force-dynamic';

export default async function AdminLicensesPage() {
  const licenses = await listLicenses(false);
  return <LicensesClient initialLicenses={licenses} />;
}

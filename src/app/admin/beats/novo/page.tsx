import { listLicenses } from '@/lib/db';
import { BeatForm } from '@/components/admin/BeatForm';

export const dynamic = 'force-dynamic';

export default async function AdminNewBeatPage() {
  const licenses = await listLicenses(false);
  return <BeatForm licenses={licenses} />;
}

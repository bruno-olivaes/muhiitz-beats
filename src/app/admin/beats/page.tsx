import { listBeats } from '@/lib/db';
import { BeatsListClient } from '@/components/admin/BeatsListClient';

export const dynamic = 'force-dynamic';

export default async function AdminBeatsPage() {
  const beats = await listBeats(true);
  return <BeatsListClient initialBeats={beats} />;
}

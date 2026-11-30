import { notFound } from 'next/navigation';
import { getBeatById, listLicenses } from '@/lib/db';
import { BeatForm } from '@/components/admin/BeatForm';

export const dynamic = 'force-dynamic';

export default async function AdminEditBeatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [beat, licenses] = await Promise.all([getBeatById(id), listLicenses(false)]);
  if (!beat) notFound();

  return <BeatForm initialBeat={beat} licenses={licenses} />;
}

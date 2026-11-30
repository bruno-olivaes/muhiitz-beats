import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth/guard';
import { getSiteSettings } from '@/lib/db';
import { isMercadoPagoConfigured, isR2Configured, isSupabaseConfigured } from '@/lib/env';
import { AdminShell } from '@/components/admin/AdminShell';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login?next=/admin');
  }
  if (user.role !== 'admin') {
    redirect('/conta');
  }

  const settings = await getSiteSettings();
  const isProductionConnected =
    isSupabaseConfigured() && isR2Configured() && isMercadoPagoConfigured();

  return (
    <AdminShell
      user={user}
      isProductionConnected={isProductionConnected}
      brandName={settings.brandName}
    >
      {children}
    </AdminShell>
  );
}

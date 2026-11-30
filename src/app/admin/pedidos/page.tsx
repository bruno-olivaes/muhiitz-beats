import { listOrders } from '@/lib/db';
import { OrdersClient } from '@/components/admin/OrdersClient';

export const dynamic = 'force-dynamic';

export default async function AdminOrdersPage() {
  const orders = await listOrders();
  return <OrdersClient initialOrders={orders} />;
}

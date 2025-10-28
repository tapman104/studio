import OrdersClient from '@/components/dashboard/OrdersClient';
import { getOrders } from '@/lib/firebase/firestore.server';

export default async function AdminOrdersPage() {
  const initialOrders = await getOrders();

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight font-headline">All Orders</h1>
      <p className="text-muted-foreground mb-6">View and manage all customer orders.</p>
      <OrdersClient initialOrders={initialOrders} userRole="admin" />
    </div>
  );
}

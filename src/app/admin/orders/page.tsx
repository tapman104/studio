
import { getOrders } from '@/lib/firebase/firestore.server';
import OrdersClient from '@/components/dashboard/OrdersClient';

export const revalidate = 0; // Revalidate data on every request

export default async function AdminOrdersPage() {
    const initialOrders = await getOrders();

    return (
        <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold tracking-tight font-headline">All Orders</h1>
              <p className="text-muted-foreground">View and manage all customer orders.</p>
            </div>
            <OrdersClient initialOrders={initialOrders} userRole="admin" />
        </div>
    );
}

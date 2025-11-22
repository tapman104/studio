
import { getOrders } from '@/lib/firebase/firestore.server';
import OrdersClient from '@/components/dashboard/OrdersClient';

export const revalidate = 0;

export default async function StaffOrdersPage() {
    // Staff see all active orders by default.
    // The route is protected, so only staff/admin can access this.
    // Filtering by assigned staff can be a future client-side feature.
    const initialOrders = await getOrders();

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline">Manage Orders</h1>
                <p className="text-muted-foreground">View and update all customer repair orders.</p>
            </div>
            <OrdersClient initialOrders={initialOrders} userRole="staff" />
        </div>
    );
}

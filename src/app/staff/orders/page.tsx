
import { getOrders } from '@/lib/firebase/firestore.server';
import OrdersClient from '@/components/dashboard/OrdersClient';
import { auth } from '@/lib/firebase/server-config';

export const revalidate = 0;

export default async function StaffOrdersPage() {
    const user = auth.currentUser;
    // Staff see active orders by default.
    // Completed/cancelled orders can be viewed via filtering in a future update.
    const initialOrders = await getOrders({ assignedStaffId: user?.uid });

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

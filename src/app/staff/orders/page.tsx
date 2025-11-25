
import { getOrders } from '@/lib/firebase/firestore.server';
import OrdersClient from '@/components/dashboard/OrdersClient';
import type { RepairOrder } from '@/types';

export const revalidate = 0;

export default async function StaffOrdersPage() {
    // Staff see active orders by default.
    const initialOrders: RepairOrder[] = await getOrders({ active: true });
    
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

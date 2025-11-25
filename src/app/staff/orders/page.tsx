
import { getOrders, getUsers } from '@/lib/firebase/firestore.server';
import OrdersClient from '@/components/dashboard/OrdersClient';
import type { RepairOrder, User } from '@/types';
import StaffOrdersClient from '@/components/dashboard/StaffOrdersClient';

export const revalidate = 0;

export default async function StaffOrdersPage() {
    // Staff see all orders.
    const [initialOrders, allUsers] = await Promise.all([
        getOrders({ userRole: 'staff' }),
        getUsers()
    ]);
    
    const customers = allUsers.filter(u => u.role === 'customer');

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline">Manage Orders</h1>
                <p className="text-muted-foreground">View and update all customer repair orders.</p>
            </div>
            <StaffOrdersClient initialOrders={initialOrders} customers={customers} />
        </div>
    );
}

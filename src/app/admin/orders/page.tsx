
import { getOrders } from '@/lib/firebase/firestore.server';
import OrdersClient from '@/components/dashboard/OrdersClient';
import type { RepairOrder } from '@/types';
import { auth } from '@/lib/firebase/server-config';
import { cookies } from 'next/headers';
import { getUserRole } from '@/lib/firebase/firestore.server';


export const revalidate = 0; // Don't cache this page

export default async function AdminOrdersPage() {
    // Fetch all orders on the server for admins
    const initialOrders: RepairOrder[] = await getOrders({ userRole: 'admin' });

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


'use client';
import { useState, useEffect } from 'react';
import OrdersClient from '@/components/dashboard/OrdersClient';
import { getOrders } from '@/lib/firebase/firestore.client';
import type { RepairOrder } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';


function StaffOrdersPageSkeleton() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline">Manage Orders</h1>
                <p className="text-muted-foreground">View and update all customer repair orders.</p>
            </div>
            <Skeleton className="h-[400px] w-full rounded-lg" />
        </div>
    )
}

export default function StaffOrdersPage() {
    const [initialOrders, setInitialOrders] = useState<RepairOrder[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Staff and Admins see active orders by default.
        // Completed/cancelled orders can be viewed via filtering in a future update.
        getOrders().then(orders => {
            setInitialOrders(orders);
            setLoading(false);
        });
    }, []);

    if (loading) {
        return <StaffOrdersPageSkeleton />;
    }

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

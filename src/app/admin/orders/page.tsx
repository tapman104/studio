
'use client';
import { useState, useEffect } from 'react';
import OrdersClient from '@/components/dashboard/OrdersClient';
import { getOrders } from '@/lib/firebase/firestore.client';
import type { RepairOrder } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';


function OrdersPageSkeleton() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline">All Orders</h1>
                <p className="text-muted-foreground mb-6">View and manage all customer orders.</p>
            </div>
            <Skeleton className="h-[400px] w-full rounded-lg" />
        </div>
    )
}


export default function AdminOrdersPage() {
    const [initialOrders, setInitialOrders] = useState<RepairOrder[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getOrders().then(orders => {
            setInitialOrders(orders);
            setLoading(false);
        });
    }, []);


    if (loading) {
        return <OrdersPageSkeleton />;
    }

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

'use client';
import { useState, useEffect } from 'react';
import OrdersClient from '@/components/dashboard/OrdersClient';
import { getCustomerOrders } from '@/lib/firebase/firestore';
import { useAuth } from '@/hooks/use-auth';
import type { Order } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function CustomerDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    if (user) {
      getCustomerOrders(user.uid)
        .then(setOrders)
        .finally(() => setLoading(false));
    }
  }, [user]);

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight font-headline">My Orders</h1>
      <p className="text-muted-foreground mb-6">Here is a list of your service requests.</p>
      {authLoading || loading ? (
        <div className="space-y-2">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
        </div>
      ) : (
        <OrdersClient initialOrders={orders} userRole="customer" />
      )}
    </div>
  );
}

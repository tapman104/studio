'use client';
import { useState, useEffect } from 'react';
import OrdersClient from '@/components/dashboard/OrdersClient';
import { getCustomerOrders } from '@/lib/firebase/firestore.client';
import { useAuth } from '@/hooks/use-auth';
import type { Order } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';

// A client-side wrapper to fetch and display orders
function CustomerOrdersWrapper() {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      // Switched to a client-side safe function
      getCustomerOrders(user.uid)
        .then(setOrders)
        .finally(() => setLoading(false));
    }
  }, [user]);

  if (authLoading || loading) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    );
  }

  return <OrdersClient initialOrders={orders} userRole="customer" />;
}

export default function CustomerDashboardPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight font-headline">My Repairs</h1>
      <p className="text-muted-foreground mb-6">Here is a list of your repair requests.</p>
      <CustomerOrdersWrapper />
    </div>
  );
}

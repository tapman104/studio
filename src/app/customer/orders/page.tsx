
'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import OrdersClient from '@/components/dashboard/OrdersClient';
import { getCustomerOrders } from '@/lib/firebase/firestore.client';
import type { RepairOrder } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';

function OrdersPageSkeleton() {
  return (
    <div className="space-y-6">
       <div>
        <h1 className="text-3xl font-bold tracking-tight font-headline">My Orders</h1>
        <p className="text-muted-foreground mb-6">View the status of all your repair orders.</p>
      </div>
      <Skeleton className="h-[200px] w-full rounded-lg" />
    </div>
  )
}


export default function CustomerOrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<RepairOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // **FIX**: The primary guard. Do not proceed until authentication is resolved AND we have a user with a UID.
    if (authLoading || !user?.uid) {
      // If auth is still loading, or if there's no user, we wait.
      // The loading skeleton will be displayed.
      return;
    }

    const fetchOrders = async () => {
      setLoading(true);
      // Now we are certain user.uid is available.
      const userOrders = await getCustomerOrders(user.uid);
      setOrders(userOrders);
      setLoading(false);
    };

    fetchOrders();
  }, [user, authLoading, router]);


  // Show skeleton while auth is loading or initial data fetch is in progress
  if (loading || authLoading) {
    return <OrdersPageSkeleton />;
  }

  // If auth is done and we still have no user, redirect. This is a fallback.
  if (!user) {
    router.replace('/login');
    return <OrdersPageSkeleton />;
  }


  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight font-headline">My Orders</h1>
      <p className="text-muted-foreground mb-6">View the status of all your repair orders.</p>
      <OrdersClient initialOrders={orders} userRole="customer" />
    </div>
  );
}

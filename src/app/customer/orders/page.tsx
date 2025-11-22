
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

  // First effect: Handles redirection based on auth state.
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
    }
  }, [authLoading, user, router]);

  // Second effect: Fetches data only when the user is authenticated.
  useEffect(() => {
    if (authLoading || !user?.uid) {
      // If auth is loading, or if there's no user or user.uid, we wait.
      return;
    }

    const fetchOrders = async () => {
      setLoading(true);
      const userOrders = await getCustomerOrders(user.uid);
      setOrders(userOrders);
      setLoading(false);
    };

    fetchOrders();
  }, [authLoading, user]); // Depend only on auth state and user object


  // Show skeleton while auth is loading or initial data fetch is in progress
  if (authLoading || loading) {
    return <OrdersPageSkeleton />;
  }

  // If auth is done and we still have no user, the first useEffect will have already initiated a redirect.
  // We can show the skeleton while that redirect is in-flight.
  if (!user) {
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

    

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
    if (authLoading) {
      return; // Wait for auth to finish loading
    }
    if (!user) {
      router.replace('/login');
      return;
    }

    const fetchOrders = async () => {
      // **FIX**: Ensure user.uid is available before calling
      if (user.uid) {
        setLoading(true);
        const userOrders = await getCustomerOrders(user.uid);
        setOrders(userOrders);
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user, authLoading, router]);


  if (loading || authLoading) {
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

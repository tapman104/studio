
'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { collection, query, where, onSnapshot, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { RepairOrder } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { FirestorePermissionError } from '@/lib/firebase/errors';
import { errorEmitter } from '@/lib/firebase/error-emitter';

function OrderHistorySkeleton() {
  return (
    <div className="space-y-4">
      {[...Array(3)].map((_, i) => (
        <Card key={i}>
          <CardHeader>
            <Skeleton className="h-5 w-1/4" />
            <Skeleton className="h-4 w-1/2" />
          </CardHeader>
          <CardContent className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function OrderCard({ order }: { order: RepairOrder }) {
  const getStatusVariant = (status: RepairOrder['status']) => {
    switch (status) {
      case 'completed': return 'default';
      case 'in_progress':
      case 'scheduled':
      case 'accepted':
         return 'secondary';
      case 'cancelled':
      case 'no_show':
        return 'destructive';
      case 'pending': return 'outline';
      default: return 'outline';
    }
  };

  const toDate = (ts: Timestamp | Date | undefined): Date | null => {
    if (!ts) return null;
    return ts instanceof Timestamp ? ts.toDate() : ts;
  }

  const createdAtDate = toDate(order.createdAt);
  const updatedAtDate = toDate(order.updatedAt);

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
            <div>
                <CardTitle className="text-lg">Order #{order.id.substring(0, 8)}</CardTitle>
                <CardDescription>{order.deviceBrand} {order.deviceModel}</CardDescription>
            </div>
            <Badge variant={getStatusVariant(order.status)} className="capitalize">{order.status.replace(/_/g, ' ')}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <p><span className="font-semibold">Issue:</span> {order.issueDescription}</p>
        <div className="text-xs text-muted-foreground flex justify-between">
            {createdAtDate && <p>Created: {format(createdAtDate, 'PPp')}</p>}
            {updatedAtDate && <p>Updated: {format(updatedAtDate, 'PPp')}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

export default function OrderHistoryPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<RepairOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }

    // This is the critical guard: ensure user and user.uid exist before querying.
    if (!user.uid) {
        setLoading(false);
        setError("Could not verify user identity. Please try logging in again.");
        return;
    }

    setLoading(true);
    // Correct query that matches Firestore rules for customers
    const q = query(
      collection(db, "repairOrders"),
      where("userId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedOrders = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as RepairOrder));
      
      // Sort on the client since orderBy in query is restricted for customers
      const sortedOrders = fetchedOrders.sort((a, b) => {
        const dateA = a.createdAt ? (a.createdAt as Timestamp).toDate().getTime() : 0;
        const dateB = b.createdAt ? (b.createdAt as Timestamp).toDate().getTime() : 0;
        return dateB - dateA;
      });

      setOrders(sortedOrders);
      setLoading(false);
    }, (err) => {
      const permissionError = new FirestorePermissionError({
        path: `repairOrders where userId == ${user.uid}`,
        operation: 'list',
      });
      errorEmitter.emit('permission-error', permissionError);
      setError("Failed to load your orders. Please try again later.");
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, authLoading, router]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-headline">Order History</h1>
        <p className="text-muted-foreground">A real-time view of all your repair orders.</p>
      </div>

      {(authLoading || loading) ? (
        <OrderHistorySkeleton />
      ) : error ? (
        <div className="text-center p-8 border-2 border-dashed rounded-lg">
          <p className="text-destructive">{error}</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center p-8 border-2 border-dashed rounded-lg">
          <p className="text-muted-foreground">You don’t have any orders yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}

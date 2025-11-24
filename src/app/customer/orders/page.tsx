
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

  const toDate = (ts: any): Date | null => {
    if (!ts) return null;
    return ts instanceof Timestamp ? ts.toDate() : new Date(ts);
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
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    // Guard against running the query before auth is ready or if there's no user.
    if (authLoading || !user) {
      // If auth is loading, we wait. If auth is done and there's no user,
      // we don't proceed to query.
      if (!authLoading && !user) {
        router.replace('/login');
      }
      return;
    }
    
    // Auth is confirmed, and we have a user. Start fetching data.
    setLoading(true);

    const q = query(
      collection(db, "repairOrders"),
      where("userId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedOrders = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as RepairOrder));
      
      // Sort on the client since orderBy in query can cause permission issues if not indexed correctly with the where clause.
      const sortedOrders = fetchedOrders.sort((a, b) => {
        const dateA = a.createdAt ? (a.createdAt as any).toDate?.().getTime() || 0 : 0;
        const dateB = b.createdAt ? (b.createdAt as any).toDate?.().getTime() || 0 : 0;
        return dateB - dateA;
      });

      setOrders(sortedOrders);
      setError(null); // Clear previous errors on successful fetch
      setLoading(false);
    }, (err) => {
      // Guard against null user in the error handler as well.
      const uid = user?.uid ?? "UNKNOWN_USER";
      const permissionError = new FirestorePermissionError({
        path: `repairOrders where userId == ${uid}`,
        operation: 'list',
      });
      errorEmitter.emit('permission-error', permissionError);
      setError(permissionError);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, authLoading, router]);

  if (authLoading || loading) {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline">Order History</h1>
                <p className="text-muted-foreground">A real-time view of all your repair orders.</p>
            </div>
            <OrderHistorySkeleton />
        </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-headline">Order History</h1>
        <p className="text-muted-foreground">A real-time view of all your repair orders.</p>
      </div>

      {error ? (
        <div className="text-center p-8 border-2 border-dashed rounded-lg">
          <p className="text-destructive">Error: Could not load your orders. Please try again later.</p>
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

'use client';
import { useState, useEffect } from 'react';
import NewOrderForm from '@/components/dashboard/NewOrderForm';
import { getServices } from '@/lib/firebase/firestore.client';
import type { Service } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';


function NewOrderPageSkeleton() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline">Request a New Repair</h1>
                <p className="text-muted-foreground mb-6">Choose a repair service from the list below to create a new order.</p>
            </div>
            <Skeleton className="h-[250px] w-full max-w-2xl rounded-lg" />
        </div>
    )
}


export default function NewOrderPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

    useEffect(() => {
        getServices().then(services => {
            setServices(services);
            setLoading(false);
        });
    }, []);

  if (loading) {
    return <NewOrderPageSkeleton />;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight font-headline">Request a New Repair</h1>
      <p className="text-muted-foreground mb-6">Choose a repair service from the list below to create a new order.</p>
      <NewOrderForm services={services} />
    </div>
  );
}

'use client';
import { useState, useEffect } from 'react';
import ServicesClient from '@/components/dashboard/ServicesClient';
import { getServices } from '@/lib/firebase/firestore.client';
import type { Service } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';

function ServicesPageSkeleton() {
    return (
        <div className="space-y-6">
             <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline">Manage Services</h1>
                <p className="text-muted-foreground mb-6">Add, edit, or remove services offered by MobileFix.</p>
            </div>
            <Skeleton className="h-[200px] w-full rounded-lg" />
        </div>
    )
}

export default function ServicesPage() {
    const [initialServices, setInitialServices] = useState<Service[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getServices().then(services => {
            setInitialServices(services);
            setLoading(false);
        });
    }, []);
    

    if (loading) {
        return <ServicesPageSkeleton />;
    }

    return (
        <div>
            <h1 className="text-3xl font-bold tracking-tight font-headline">Manage Services</h1>
            <p className="text-muted-foreground mb-6">Add, edit, or remove services offered by MobileFix.</p>
            <ServicesClient initialServices={initialServices} />
        </div>
    );
}

'use client';

import { useState, useEffect } from 'react';
import ActivityLogClient from '@/components/dashboard/ActivityLogClient';
import { getActivityLogs } from '@/lib/firebase/firestore.client';
import type { Activity } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';

function ActivityLogPageSkeleton() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline">activity</h1>
                <p className="text-muted-foreground">An audit trail of all significant events in the application.</p>
            </div>
            <Skeleton className="h-[400px] w-full rounded-lg" />
        </div>
    )
}

export default function AdminActivityLogPage() {
    const [initialLogs, setInitialLogs] = useState<Activity[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getActivityLogs(25).then(logs => {
            setInitialLogs(logs);
            setLoading(false);
        });
    }, []);

    if (loading) {
        return <ActivityLogPageSkeleton />;
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline">activity</h1>
                <p className="text-muted-foreground">An audit trail of all significant events in the application.</p>
            </div>
            <ActivityLogClient initialLogs={initialLogs} />
        </div>
    );
}

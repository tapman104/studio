'use client';

import ActivityLogClient from '@/components/dashboard/ActivityLogClient';
import { getActivityLogs } from '@/lib/firebase/firestore.client';

// This page remains a client component because it has real-time updates
// and pagination logic that is best handled on the client.
// However, the initial data fetch could be moved to a server component wrapper
// in a future optimization if the initial load becomes a bottleneck.

export default function AdminActivityLogPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline">activity</h1>
                <p className="text-muted-foreground">An audit trail of all significant events in the application.</p>
            </div>
            <ActivityLogClient initialLogs={[]} />
        </div>
    );
}

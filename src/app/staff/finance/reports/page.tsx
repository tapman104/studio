'use client';

import ReportsClient from '@/components/dashboard/finance/ReportsClient';
import { useSummaries } from '@/hooks/use-finance';
import { useAuth } from '@/hooks/use-auth';
import { Skeleton } from '@/components/ui/skeleton';

function ReportsSkeleton() {
    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-72" />
            </div>
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-96 w-full" />
        </div>
    )
}

export default function ReportsPage() {
    const { user } = useAuth();
    const { summaries, loading } = useSummaries(user?.uid);
    
    if (loading) {
        return <ReportsSkeleton />;
    }

    return <ReportsClient summaries={summaries} />;
}

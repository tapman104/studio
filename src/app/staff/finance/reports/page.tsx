'use client';

import ReportsClient from '@/components/dashboard/finance/ReportsClient';
import { useSummaries } from '@/hooks/use-finance';
import { useAuth } from '@/hooks/use-auth';
import { PageHeader, PageSkeleton, NotLoggedIn, EmptyState, ErrorState } from '@/components/dashboard/finance/page-helpers';

export default function ReportsPage() {
    const { user, loading: authLoading } = useAuth();
    const { summaries, loading: dataLoading, error } = useSummaries(user?.uid);
    
    if (authLoading) {
        return (
             <>
                <PageHeader title="Financial Reports" description="View aggregated financial summaries for different periods." />
                <PageSkeleton />
            </>
        )
    }

    if (!user) {
        return <NotLoggedIn />;
    }

    if (dataLoading) {
       return (
             <>
                <PageHeader title="Financial Reports" description="View aggregated financial summaries for different periods." />
                <PageSkeleton />
            </>
        )
    }

    if (error) {
        return <ErrorState message={error.message} />;
    }

    if (!summaries || summaries.length === 0) {
        return (
            <>
                <PageHeader title="Financial Reports" description="View aggregated financial summaries for different periods." />
                <EmptyState message="No summary data available. Ledger entries must be created first." />
            </>
        )
    }

    return <ReportsClient summaries={summaries} />;
}
    
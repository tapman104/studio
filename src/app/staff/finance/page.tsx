'use client';

import { useAuth } from '@/hooks/use-auth';
import { useSummaries } from '@/hooks/use-finance';
import FinanceDashboard from '@/components/dashboard/finance/FinanceDashboard';
import { PageHeader, PageSkeleton, NotLoggedIn, EmptyState } from '@/components/dashboard/finance/page-helpers';

export default function FinancePage() {
    const { user, loading: authLoading } = useAuth();
    const { summaries, loading: dataLoading, error } = useSummaries(user?.uid);

    if (authLoading) {
        return (
            <>
                <PageHeader title="Finance Dashboard" description="An overview of your financial activity." />
                <PageSkeleton />
            </>
        );
    }
    
    if (!user) {
        return <NotLoggedIn />;
    }

    if (dataLoading) {
        return (
            <>
                <PageHeader title="Finance Dashboard" description="An overview of your financial activity." />
                <PageSkeleton />
            </>
        );
    }

    if (error) {
        // This is a placeholder, you can create a more specific error component
        return <p>Error loading summaries: {error.message}</p>
    }

    if (!summaries || summaries.length === 0) {
        return (
            <>
                <PageHeader title="Finance Dashboard" description="An overview of your financial activity." />
                <EmptyState message="No financial summaries found. Add ledger entries to generate reports." />
            </>
        )
    }
    
    return (
        <div className="space-y-6">
            <PageHeader title="Finance Dashboard" description="An overview of your financial activity." />
            <FinanceDashboard summaries={summaries} />
        </div>
    );
}

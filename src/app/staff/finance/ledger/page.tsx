'use client';

import LedgerClient from '@/components/dashboard/LedgerClient';
import { useAccounts, useLedger } from '@/hooks/use-finance';
import { useAuth } from '@/hooks/use-auth';
import { PageHeader, PageSkeleton, NotLoggedIn, EmptyState } from '@/components/dashboard/finance/page-helpers';

export default function LedgerPage() {
    const { user, loading: authLoading } = useAuth();
    // Conditionally call hooks only when user.uid is available
    const { entries, loading: ledgerLoading, error: ledgerError } = useLedger(user?.uid);
    const { accounts, loading: accountsLoading, error: accountsError } = useAccounts(user?.uid);

    const dataLoading = ledgerLoading || accountsLoading;
    const error = ledgerError || accountsError;

    if (authLoading) {
        return (
            <>
                <PageHeader title="Daily Finance" description="A simplified view of your daily financial activity." />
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
                <PageHeader title="Daily Finance" description="A simplified view of your daily financial activity." />
                <PageSkeleton />
            </>
        )
    }

    if (error) {
        return <p>Error: {error.message}</p>
    }
    
    // For staff, we show the simplified daily ledger.
    // The full ledger is available under reports or for admins.
    if (user.role === 'staff') {
        return <LedgerClient initialEntries={entries} />;
    }
    
    // For admins, show the full-featured ledger client
    return <LedgerClient initialEntries={entries} />;
}

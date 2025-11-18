'use client';

import LedgerClient from '@/components/dashboard/finance/LedgerClient';
import { useAccounts, useLedger } from '@/hooks/use-finance';
import { useAuth } from '@/hooks/use-auth';
import { PageHeader, PageSkeleton, NotLoggedIn, EmptyState, ErrorState } from '@/components/dashboard/finance/page-helpers';

export default function LedgerPage() {
    const { user, loading: authLoading } = useAuth();
    
    // Conditionally call hooks only when user.uid is available
    const { entries, loading: ledgerLoading, error: ledgerError } = useLedger(authLoading ? undefined : user?.uid);
    const { accounts, loading: accountsLoading, error: accountsError } = useAccounts(authLoading ? undefined : user?.uid);

    if (authLoading) {
        return (
            <>
                <PageHeader title="General Ledger" description="View, add, and manage all financial transactions." />
                <PageSkeleton />
            </>
        );
    }

    if (!user) {
        return <NotLoggedIn />;
    }
    
    // Now that auth is done, we can safely use user.uid to check data state
    const dataLoading = ledgerLoading || accountsLoading;
    const error = ledgerError || accountsError;

    if (dataLoading) {
        return (
             <>
                <PageHeader title="General Ledger" description="View, add, and manage all financial transactions." />
                <PageSkeleton />
            </>
        )
    }

    if (error) {
        return <ErrorState message={error.message} />
    }

    if (!entries || !accounts) {
        return <EmptyState message="Ledger entries or accounts could not be loaded." />;
    }
    
    // Pass the user.uid safely to the client component
    return <LedgerClient initialEntries={entries} accounts={accounts} staffId={user.uid} />;
}
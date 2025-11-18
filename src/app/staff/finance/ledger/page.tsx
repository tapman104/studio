'use client';

import LedgerClient from '@/components/dashboard/finance/LedgerClient';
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
                <PageHeader title="General Ledger" description="View, add, and manage all financial transactions." />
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
                <PageHeader title="General Ledger" description="View, add, and manage all financial transactions." />
                <PageSkeleton />
            </>
        )
    }

    if (error) {
        return <p>Error: {error.message}</p>
    }
    
    return <LedgerClient initialEntries={entries} accounts={accounts} staffId={user.uid} />;
}

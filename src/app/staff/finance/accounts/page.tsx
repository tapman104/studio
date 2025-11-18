'use client';

import AccountsClient from '@/components/dashboard/finance/AccountsClient';
import { useAccounts } from '@/hooks/use-finance';
import { useAuth } from '@/hooks/use-auth';
import { PageHeader, PageSkeleton, NotLoggedIn, EmptyState, ErrorState } from '@/components/dashboard/finance/page-helpers';


export default function AccountsPage() {
    const { user, loading: authLoading } = useAuth();
    // Only call the hook if user.uid is available
    const { accounts, loading: dataLoading, error } = useAccounts(user?.uid);
    
    if (authLoading) {
        return (
            <>
                <PageHeader title="Chart of Accounts" description="Manage the foundational accounts for your financial ledger." />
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
                <PageHeader title="Chart of Accounts" description="Manage the foundational accounts for your financial ledger." />
                <PageSkeleton />
            </>
        )
    }

    if (error) {
        return <ErrorState message={error.message} />;
    }

    if (!accounts || accounts.length === 0) {
        return (
             <>
                <PageHeader title="Chart of Accounts" description="Manage the foundational accounts for your financial ledger." />
                <EmptyState message="No accounts found. Please seed the default accounts." />
             </>
        )
    }
    
    // We pass the confirmed staffId to the client component
    return <AccountsClient accounts={accounts} staffId={user.uid} />;
}
    
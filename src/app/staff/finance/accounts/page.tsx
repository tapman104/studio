'use client';

import AccountsClient from '@/components/dashboard/finance/AccountsClient';
import { useAccounts } from '@/hooks/use-finance';
import { useAuth } from '@/hooks/use-auth';
import { PageHeader, PageSkeleton, NotLoggedIn, EmptyState } from '@/components/dashboard/finance/page-helpers';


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
        return <p>Error: {error.message}</p>;
    }
    
    // We pass the confirmed staffId to the client component
    return <AccountsClient accounts={accounts} staffId={user.uid} />;
}

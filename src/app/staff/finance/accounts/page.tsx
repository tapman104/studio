'use client';

import AccountsClient from '@/components/dashboard/finance/AccountsClient';
import { useAccounts } from '@/hooks/use-finance';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/use-auth';

function AccountsSkeleton() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="space-y-2">
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-4 w-72" />
                </div>
                <Skeleton className="h-10 w-24" />
            </div>
            <div className="space-y-4">
                <Skeleton className="h-8 w-32" />
                <Skeleton className="h-40 w-full" />
            </div>
             <div className="space-y-4">
                <Skeleton className="h-8 w-32" />
                <Skeleton className="h-40 w-full" />
            </div>
        </div>
    )
}


export default function AccountsPage() {
    const { user } = useAuth();
    const staffId = user?.uid;
    const { accounts, loading } = useAccounts(staffId);
    
    if (loading) {
        return <AccountsSkeleton />;
    }

    return <AccountsClient accounts={accounts} staffId={staffId!} />;
}

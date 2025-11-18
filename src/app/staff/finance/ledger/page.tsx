'use client';

import LedgerClient from '@/components/dashboard/finance/LedgerClient';
import { useAccounts, useLedger } from '@/hooks/use-finance';
import { useAuth } from '@/hooks/use-auth';
import { Skeleton } from '@/components/ui/skeleton';

function LedgerSkeleton() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                 <div className="space-y-2">
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-4 w-72" />
                </div>
                <Skeleton className="h-10 w-28" />
            </div>
            <div className="flex gap-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-24" />
            </div>
            <Skeleton className="h-96 w-full" />
        </div>
    )
}

export default function LedgerPage() {
    const { user } = useAuth();
    const staffId = user?.uid;
    const { entries, loading: ledgerLoading } = useLedger(staffId);
    const { accounts, loading: accountsLoading } = useAccounts(staffId);

    if (ledgerLoading || accountsLoading) {
        return <LedgerSkeleton />;
    }
    
    return <LedgerClient initialEntries={entries} accounts={accounts} staffId={staffId!} />;
}

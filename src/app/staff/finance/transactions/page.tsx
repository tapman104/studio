
'use client';

import { useAuth } from '@/hooks/use-auth';
import { useSearchParams } from 'next/navigation';
import TransactionsClient from '@/components/finance/TransactionsClient';
import { Skeleton } from '@/components/ui/skeleton';

function TransactionsPageSkeleton() {
    return (
        <div className="space-y-6">
            <div>
                <Skeleton className="h-8 w-1/2" />
                <Skeleton className="h-5 w-1/3 mt-2" />
            </div>
            <Skeleton className="h-96 w-full" />
        </div>
    );
}

export default function AllTransactionsPage() {
    const { user, loading: authLoading } = useAuth();
    const searchParams = useSearchParams();
    const filter = searchParams.get('filter');

    if (authLoading || !user?.uid) {
        return <TransactionsPageSkeleton />;
    }

    const getTitle = () => {
        switch (filter) {
            case 'customer-credit':
                return 'Customer Credit Book';
            case 'supplier-credit':
                return 'Supplier Dues';
            default:
                return 'Transactions Log';
        }
    };

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-headline">{getTitle()}</h1>
          <p className="text-muted-foreground">A detailed, searchable log of all financial movements.</p>
        </div>
        <TransactionsClient staffId={user.uid} />
      </div>
    );
}

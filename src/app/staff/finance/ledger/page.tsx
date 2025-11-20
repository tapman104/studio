'use client';

import { Suspense, useMemo } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useDailySummary, useLedger } from '@/hooks/use-finance';
import { StatCard, StatCardSkeleton } from '@/components/finance/StatCard';
import { LedgerTable, LedgerTableSkeleton } from '@/components/finance/LedgerTable';
import { AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

const MiniDashboardSkeleton = () => (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        {[...Array(6)].map((_, i) => <StatCardSkeleton key={i} />)}
    </div>
);

const PageSkeleton = () => (
    <div className="space-y-6 animate-pulse">
         <div>
            <div className="h-8 bg-muted rounded w-1/2 mb-2"></div>
            <div className="h-5 bg-muted rounded w-1/3"></div>
        </div>
        <MiniDashboardSkeleton />
        <LedgerTableSkeleton />
    </div>
);

const ErrorState = ({ message, onRetry }: { message: string, onRetry: () => void }) => (
    <div className="flex flex-col items-center justify-center h-full text-center py-12 bg-card rounded-lg">
        <AlertTriangle className="w-12 h-12 text-destructive" />
        <h3 className="mt-4 text-xl font-semibold">An Error Occurred</h3>
        <p className="mt-2 text-muted-foreground">{message}</p>
        <Button onClick={onRetry} variant="outline" className="mt-6">Retry</Button>
    </div>
);

function LedgerPageContent() {
    const { user } = useAuth();
    const staffId = user!.uid;
    
    const today = useMemo(() => new Date(), []);
    const { summary, loading: summaryLoading, error: summaryError } = useDailySummary(staffId, today);
    const { entries, loading: entriesLoading, error: entriesError } = useLedger(staffId, today);

    const isLoading = summaryLoading || entriesLoading;
    const error = summaryError || entriesError;

    if (error) {
        let errorMessage = "An unknown error occurred.";
        if (summaryError) errorMessage = "Failed to load daily summary.";
        if (entriesError) errorMessage = "Failed to load ledger entries.";
        return <ErrorState message={errorMessage} onRetry={() => window.location.reload()} />;
    }
    
    const safeSummary = useMemo(() => summary ?? { profit: 0, expense: 0, offlineTotal: 0, onlineTotal: 0, creditGiven: 0, closingBalance: 0, isClosed: false }, [summary]);

    return (
        <div className="space-y-6">
             <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline">Daily Ledger</h1>
                <p className="text-muted-foreground">
                    Detailed transaction list for {format(today, 'MMMM do, yyyy')}
                </p>
            </div>

            {isLoading ? <MiniDashboardSkeleton /> :
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    <StatCard label="Today's Profit" value={safeSummary.profit} color="profit" />
                    <StatCard label="Today's Expense" value={safeSummary.expense} color="expense" />
                    <StatCard label="Cash" value={safeSummary.offlineTotal} color="offline" />
                    <StatCard label="Online" value={safeSummary.onlineTotal} color="online" />
                    <StatCard label="Credit" value={safeSummary.creditGiven} color="credit" />
                    <StatCard label="Closing Balance" value={safeSummary.closingBalance} color="balance" />
                </div>
            }
           
            {isLoading ? <LedgerTableSkeleton /> : 
                <Suspense fallback={<LedgerTableSkeleton />}>
                    <LedgerTable entries={entries || []} staffId={staffId} isDayClosed={safeSummary.isClosed} />
                </Suspense>
            }
        </div>
    );
}

export default function LedgerPage() {
    const { user, loading: authLoading } = useAuth();
    
    if (authLoading || !user?.uid) {
        return <PageSkeleton />;
    }
    
    return <LedgerPageContent />;
}

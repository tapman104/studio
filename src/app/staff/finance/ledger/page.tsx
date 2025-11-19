
'use client';

import { useAuth } from '@/hooks/use-auth';
import { useDailySummary, useLedger } from '@/hooks/use-finance';
import { StatCard } from '@/components/finance/StatCard';
import { LedgerTable } from '@/components/finance/LedgerTable';
import { Loader2 } from 'lucide-react';
import { format } from 'date-fns';

const MiniDashboardSkeleton = () => (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6 animate-pulse">
        {[...Array(6)].map((_, i) => <div key={i} className="h-24 bg-card rounded-lg"></div>)}
    </div>
)

export default function LedgerPage() {
    const { user, loading: authLoading } = useAuth();
    const staffId = user?.uid;
    
    const today = new Date();
    const { summary, loading: summaryLoading } = useDailySummary(staffId, today);
    const { entries, loading: entriesLoading } = useLedger(staffId, today);

    const isLoading = authLoading || summaryLoading || entriesLoading;

    return (
        <div className="space-y-6">
             <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline">Daily Ledger</h1>
                <p className="text-muted-foreground">
                    Detailed transaction list for {format(today, 'MMMM do, yyyy')}
                </p>
            </div>

            {isLoading ? <MiniDashboardSkeleton /> : (
                 <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    <StatCard label="Today's Profit" value={summary?.profit} color="profit" />
                    <StatCard label="Today's Expense" value={summary?.expense} color="expense" />
                    <StatCard label="Cash" value={summary?.offlineTotal} color="offline" />
                    <StatCard label="Online" value={summary?.onlineTotal} color="online" />
                    <StatCard label="Credit" value={summary?.creditGiven} color="credit" />
                    <StatCard label="Closing Balance" value={summary?.closingBalance} color="balance" />
                </div>
            )}
           
            {isLoading ? (
                <div className="flex justify-center items-center h-64">
                    <Loader2 className="h-8 w-8 animate-spin" />
                </div>
            ) : (
                <LedgerTable entries={entries || []} staffId={staffId!} isDayClosed={summary?.isClosed || false} />
            )}
        </div>
    );
}

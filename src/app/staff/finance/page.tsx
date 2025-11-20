'use client';

import { Suspense, useMemo, useRef } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useDailySummary, useLedger } from '@/hooks/use-finance';
import { QuickEntry } from '@/components/finance/QuickEntry';
import { StatCard } from '@/components/finance/StatCard';
import { DayClose } from '@/components/finance/DayClose';
import { AlertTriangle } from 'lucide-react';
import { exportToCsv } from '@/lib/utils';
import { format } from 'date-fns';
import { QuickLinks } from '@/components/finance/QuickLinks';
import dynamic from 'next/dynamic';
import { DailyChartsSkeleton } from '@/components/finance/charts/DailyCharts';
import { LedgerTable, LedgerTableSkeleton } from '@/components/finance/LedgerTable';
import { Button } from '@/components/ui/button';
import { ThermalPrint } from '@/components/finance/ThermalPrint';

const DailyCharts = dynamic(() => import('@/components/finance/charts/DailyCharts').then(mod => mod.DailyCharts), {
    ssr: false,
    loading: () => <DailyChartsSkeleton />,
});

const PageSkeleton = () => (
    <div className="space-y-6 animate-pulse">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
             <div className="w-full space-y-2">
                <div className="h-8 bg-muted rounded w-1/2"></div>
                <div className="h-5 bg-muted rounded w-1/3"></div>
             </div>
             <div className="h-9 w-24 bg-muted rounded-md shrink-0"></div>
        </div>
        <div className="h-10 w-full bg-muted rounded-lg"></div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
            {[...Array(7)].map((_, i) => <div key={i} className="h-28 bg-muted rounded-xl"></div>)}
        </div>
        <DailyChartsSkeleton />
        <LedgerTableSkeleton />
    </div>
);

const ErrorState = ({ message }: { message: string }) => (
    <div className="flex flex-col items-center justify-center h-full text-center py-12">
        <AlertTriangle className="w-12 h-12 text-destructive" />
        <h3 className="mt-4 text-xl font-semibold">An Error Occurred</h3>
        <p className="mt-2 text-muted-foreground">{message}</p>
    </div>
);

function FinanceDashboardContent() {
    const { user } = useAuth();
    const staffId = user!.uid;
    const today = useMemo(() => new Date(), []);
    const printAreaRef = useRef<HTMLDivElement>(null);

    const { summary, loading: summaryLoading, error: summaryError } = useDailySummary(staffId, today);
    const { entries, loading: entriesLoading, error: entriesError } = useLedger(staffId, today);

    const isLoading = summaryLoading || entriesLoading;
    const error = summaryError || entriesError;
    
    const handleExport = () => {
        if (!entries) return;
        const data = entries.map(e => {
            const d = e.date?.toDate ? e.date.toDate() : new Date(e.date as any);
            return {
                Date: format(d, 'PPpp'),
                Type: e.type,
                Category: e.category,
                Amount: e.amount,
                Payment: e.paymentMethod,
                Note: e.note,
                RecordedBy: e.recordedBy,
            };
        });
        exportToCsv(data, `ledger-${format(today, 'yyyy-MM-dd')}`);
    }
    
    const handlePrint = () => {
        if (printAreaRef.current) {
            printAreaRef.current.style.display = 'block';
            window.print();
            printAreaRef.current.style.display = 'none';
        }
    }

    if (isLoading) return <PageSkeleton />;
    if (error) return <ErrorState message={error.message} />;

    const safeSummary = summary ?? {
        closingBalance: 0,
        profit: 0,
        expense: 0,
        onlineTotal: 0,
        offlineTotal: 0,
        todaysBalance: 0,
        isClosed: false,
        date: today
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight font-headline">Finance Dashboard</h1>
                    <p className="text-muted-foreground">
                        Today's financial overview for {format(today, 'MMMM do, yyyy')}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    {summary && <DayClose staffId={staffId} summary={summary} onPrint={handlePrint} />}
                </div>
            </div>
            
            <QuickLinks staffId={staffId!} onExport={handleExport} onPrint={handlePrint} />

            <QuickEntry staffId={staffId!} />

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
                <StatCard label="Closing Balance" value={safeSummary.closingBalance} color="balance" className="xl:col-span-2" />
                <StatCard label="Today's Profit" value={safeSummary.profit} color="profit" />
                <StatCard label="Today's Expense" value={safeSummary.expense} color="expense" />
                <StatCard label="Online" value={safeSummary.onlineTotal} color="online" />
                <StatCard label="Cash" value={safeSummary.offlineTotal} color="offline" />
                <StatCard label="Today's Net" value={safeSummary.todaysBalance} color="balance" />
            </div>

            <Suspense fallback={<DailyChartsSkeleton />}>
               <DailyCharts summary={summary} />
            </Suspense>

            <Suspense fallback={<LedgerTableSkeleton />}>
              <LedgerTable entries={entries || []} staffId={staffId!} isDayClosed={safeSummary.isClosed} />
            </Suspense>

            <div ref={printAreaRef} className="print-area hidden">
                {summary && <ThermalPrint summary={summary} />}
            </div>
        </div>
    );
}

export default function FinanceDashboard() {
    const { user, loading: authLoading } = useAuth();
    
    if (authLoading || !user?.uid) {
        return <PageSkeleton />;
    }

    return <FinanceDashboardContent />;
}

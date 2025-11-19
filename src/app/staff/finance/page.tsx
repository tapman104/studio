'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useDailySummary, useLedger } from '@/hooks/use-finance';
import { QuickEntry } from '@/components/finance/QuickEntry';
import { StatCard } from '@/components/finance/StatCard';
import { DailyCharts } from '@/components/finance/charts/DailyCharts';
import { LedgerTable } from '@/components/finance/LedgerTable';
import { DayClose } from '@/components/finance/DayClose';
import { Button } from '@/components/ui/button';
import { Loader2, AlertTriangle, Download } from 'lucide-react';
import { exportToCsv } from '@/lib/utils';
import { format } from 'date-fns';
import { QuickLinks } from '@/components/finance/QuickLinks';

const PageSkeleton = () => (
    <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-card rounded"></div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
            {[...Array(6)].map((_, i) => <div key={i} className="h-28 bg-card rounded-xl"></div>)}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 h-80 bg-card rounded-xl"></div>
            <div className="h-80 bg-card rounded-xl"></div>
        </div>
        <div className="h-12 w-full bg-card rounded-xl"></div>
    </div>
);

const ErrorState = ({ message }: { message: string }) => (
    <div className="flex flex-col items-center justify-center h-full text-center py-12">
        <AlertTriangle className="w-12 h-12 text-destructive" />
        <h3 className="mt-4 text-xl font-semibold">An Error Occurred</h3>
        <p className="mt-2 text-muted-foreground">{message}</p>
    </div>
);

export default function FinanceDashboard() {
    const { user, loading: authLoading } = useAuth();
    const staffId = user?.uid;
    
    const today = new Date();
    const { summary, loading: summaryLoading, error: summaryError } = useDailySummary(staffId, today);
    const { entries, loading: entriesLoading, error: entriesError } = useLedger(staffId, today);

    const isLoading = authLoading || summaryLoading || entriesLoading;
    const error = summaryError || entriesError;

    const handleExport = () => {
        if (!entries) return;
        const data = entries.map(e => ({
            Date: format(e.date.toDate(), 'PPpp'),
            Type: e.type,
            Category: e.category,
            Amount: e.amount,
            Payment: e.paymentMethod,
            Note: e.note,
            RecordedBy: e.recordedBy,
        }));
        exportToCsv(data, `ledger-${format(today, 'yyyy-MM-dd')}`);
    }
    
    const handlePrint = () => {
        // This function will be called by the QuickLinks component
        const printArea = document.querySelector('.print-area');
        if (printArea) {
            // A small timeout helps ensure the DOM is ready for printing
            // This is a bit of a hack, but often necessary.
            (printArea as HTMLElement).style.display = 'block';
            setTimeout(() => {
                window.print();
                (printArea as HTMLElement).style.display = 'none';
            }, 100);
        }
    }


    if (isLoading) return <PageSkeleton />;
    if (error) return <ErrorState message={error.message} />;
    if (!user) return <ErrorState message="You must be logged in to view this page." />;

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
                    {summary && <DayClose staffId={staffId!} summary={summary} />}
                </div>
            </div>
            
            <QuickLinks staffId={staffId!} onExport={handleExport} onPrint={handlePrint} />

            <QuickEntry staffId={staffId!} />

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
                <StatCard label="Closing Balance" value={summary?.closingBalance} color="balance" className="xl:col-span-2" />
                <StatCard label="Today's Profit" value={summary?.profit} color="profit" />
                <StatCard label="Today's Expense" value={summary?.expense} color="expense" />
                <StatCard label="Online" value={summary?.onlineTotal} color="online" />
                <StatCard label="Cash" value={summary?.offlineTotal} color="offline" />
                <StatCard label="Today's Net" value={summary?.todaysBalance} color="balance" />
            </div>

            <DailyCharts summary={summary} />

            <LedgerTable entries={entries || []} staffId={staffId!} isDayClosed={summary?.isClosed || false} />
        </div>
    );
}

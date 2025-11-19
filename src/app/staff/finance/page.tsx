
'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useDailySummary, useLedger } from '@/hooks/use-finance';
import { QuickEntry } from '@/components/finance/QuickEntry';
import { StatCard } from '@/components/finance/StatCard';
import { DailyCharts } from '@/components/finance/charts/DailyCharts';
import { LedgerTable } from '@/components/finance/LedgerTable';
import { QuickLinks } from '@/components/finance/QuickLinks';
import { Button } from '@/components/ui/button';
import { Loader2, AlertTriangle, Printer, Download } from 'lucide-react';
import { exportToCsv } from '@/lib/utils';
import { format } from 'date-fns';

const PageSkeleton = () => (
    <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-card rounded"></div>
        <div className="h-10 w-full bg-card rounded-lg"></div>
        <div className="h-16 w-full bg-card rounded-lg"></div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div className="h-32 bg-card rounded-xl"></div>
            <div className="h-32 bg-card rounded-xl"></div>
            <div className="h-32 bg-card rounded-xl"></div>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div className="h-24 bg-card rounded-xl"></div>
            <div className="h-24 bg-card rounded-xl"></div>
            <div className="h-24 bg-card rounded-xl"></div>
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 h-80 bg-card rounded-xl"></div>
            <div className="h-80 bg-card rounded-xl"></div>
        </div>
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
        if (!summary) return;
        // This will be handled by a dedicated component and CSS
        window.print();
    };

    if (isLoading) return <PageSkeleton />;
    if (error) return <ErrorState message={error.message} />;
    if (!user) return <ErrorState message="You must be logged in to view this page." />;

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight font-headline">Finance Dashboard</h1>
                    <p className="text-muted-foreground">
                        Today's financial overview for {format(today, 'MMMM do, yyyy')}
                    </p>
                </div>
            </div>

            <QuickLinks 
                staffId={staffId!} 
                onExport={handleExport} 
                onPrint={handlePrint}
                summary={summary}
            />
            
            <QuickEntry staffId={staffId!} />

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <StatCard label="Closing Balance" value={summary?.closingBalance} color="balance" className="lg:col-span-3 text-3xl" />
                <StatCard label="Today's Profit" value={summary?.profit} color="profit" />
                <StatCard label="Today's Expense" value={summary?.expense} color="expense" />
                <StatCard label="Today's Net" value={summary?.todaysBalance} color="balance" />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <StatCard label="Cash" value={summary?.offlineTotal} color="offline" />
                <StatCard label="Online" value={summary?.onlineTotal} color="online" />
                 <StatCard label="Old Balance" value={summary?.oldBalance} color="balance" />
            </div>

            <DailyCharts summary={summary} />
        </div>
    );
}

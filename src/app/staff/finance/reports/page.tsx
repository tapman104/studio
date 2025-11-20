
'use client';

import { Suspense, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { useDailySummary } from "@/hooks/use-finance";
import { useAuth } from "@/hooks/use-auth";
import { StatCard, StatCardSkeleton } from "@/components/finance/StatCard";
import dynamic from "next/dynamic";
import { DailyChartsSkeleton } from "@/components/finance/charts/DailyCharts";

const DailyCharts = dynamic(() => import('@/components/finance/charts/DailyCharts').then(mod => mod.DailyCharts), {
    ssr: false,
    loading: () => <DailyChartsSkeleton />,
});

const ReportViewSkeleton = () => (
    <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <StatCardSkeleton key={i} />)}
        </div>
        <DailyChartsSkeleton />
    </div>
);

function ReportsPageContent() {
    const [view, setView] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('daily');
    const { user } = useAuth();
    const staffId = user!.uid;

    const today = useMemo(() => new Date(), []);
    const { summary, loading } = useDailySummary(staffId, today);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight font-headline">Financial Reports</h1>
                    <p className="text-muted-foreground">Analyse financial performance over time.</p>
                </div>
                <div className="flex items-center gap-2 p-1 bg-card rounded-lg border">
                    <Button size="sm" variant={view === 'daily' ? 'secondary' : 'ghost'} onClick={() => setView('daily')}>Daily</Button>
                    <Button size="sm" variant={view === 'weekly' ? 'secondary' : 'ghost'} onClick={() => setView('weekly')}>Weekly</Button>
                    <Button size="sm" variant={view === 'monthly' ? 'secondary' : 'ghost'} onClick={() => setView('monthly')}>Monthly</Button>
                    <Button size="sm" variant={view === 'yearly' ? 'secondary' : 'ghost'} onClick={() => setView('yearly')}>Yearly</Button>
                </div>
            </div>

            {view === 'daily' && (
                loading ? <ReportViewSkeleton /> :
                 <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <StatCard loading={loading} label="Total Profit" value={summary?.profit} color="profit" />
                        <StatCard loading={loading} label="Total Expense" value={summary?.expense} color="expense" />
                        <StatCard loading={loading} label="Net Balance" value={summary?.todaysBalance} color="balance" />
                        <StatCard loading={loading} label="Closing Balance" value={summary?.closingBalance} color="balance" />
                    </div>
                     <Suspense fallback={<DailyChartsSkeleton />}>
                        <DailyCharts summary={summary} />
                     </Suspense>
                </div>
            )}

            {(view === 'weekly' || view === 'monthly' || view === 'yearly') && (
                 <div className="border-2 border-dashed border-muted-foreground/50 rounded-lg h-96 flex items-center justify-center">
                    <p className="text-muted-foreground">{view.charAt(0).toUpperCase() + view.slice(1)} report view is under construction.</p>
                </div>
            )}
        </div>
    )
}

export default function ReportsPage() {
    const { user, loading: authLoading } = useAuth();
    
    if (authLoading || !user) {
        return (
            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight font-headline">Financial Reports</h1>
                        <p className="text-muted-foreground">Analyse financial performance over time.</p>
                    </div>
                </div>
                <ReportViewSkeleton />
            </div>
        );
    }
    
    return <ReportsPageContent />;
  }

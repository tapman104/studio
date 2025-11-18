'use client';

import { useAuth } from '@/hooks/use-auth';
import { useSummaries } from '@/hooks/use-finance';
import { useState, useEffect } from 'react';
import { PageHeader, PageSkeleton, NotLoggedIn, EmptyState, ErrorState } from '@/components/dashboard/finance/page-helpers';
import SimpleSummary from '@/components/finance/SimpleSummary';
import AdvancedDashboard from '@/components/finance/AdvancedDashboard';
import ModeSwitcher from '@/components/finance/ModeSwitcher';
import HelpPanel from '@/components/finance/HelpPanel';

export default function FinancePage() {
    const { user, loading: authLoading } = useAuth();
    const { summaries, loading: dataLoading, error } = useSummaries(user?.uid);
    
    // State to manage the view mode, with localStorage persistence
    const [mode, setMode] = useState<'simple' | 'advanced'>('simple');
    const [isHelpVisible, setHelpVisible] = useState(false);

    useEffect(() => {
        const savedMode = localStorage.getItem('financeMode') as 'simple' | 'advanced';
        if (savedMode) {
            setMode(savedMode);
        }
    }, []);

    const handleModeChange = (newMode: 'simple' | 'advanced') => {
        setMode(newMode);
        localStorage.setItem('financeMode', newMode);
    };

    if (authLoading) {
        return (
            <>
                <PageHeader title="Finance Dashboard" description="An overview of your financial activity." />
                <PageSkeleton />
            </>
        );
    }
    
    if (!user) {
        return <NotLoggedIn />;
    }

    if (dataLoading) {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <PageHeader title="Finance Dashboard" description="An overview of your financial activity." />
                    <ModeSwitcher mode={mode} setMode={handleModeChange} setHelpVisible={setHelpVisible} />
                </div>
                <PageSkeleton />
            </div>
        );
    }

    if (error) {
        return <ErrorState message={error.message} />;
    }

    if (!summaries || summaries.length === 0) {
        return (
            <div className="space-y-6">
                 <div className="flex items-center justify-between">
                    <PageHeader title="Finance Dashboard" description="An overview of your financial activity." />
                    <ModeSwitcher mode={mode} setMode={handleModeChange} setHelpVisible={setHelpVisible} />
                </div>
                <EmptyState message="No financial summaries found. Add ledger entries to generate reports." />
                 <HelpPanel isVisible={isHelpVisible} setHelpVisible={setHelpVisible} />
            </div>
        )
    }
    
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <PageHeader title={mode === 'simple' ? "Daily Finance Summary" : "Advanced Accounting Dashboard"} description={mode === 'simple' ? "A simplified view of today's key financial numbers." : "A comprehensive view of all financial data and reports."} />
                <ModeSwitcher mode={mode} setMode={handleModeChange} setHelpVisible={setHelpVisible} />
            </div>

            {mode === 'simple' ? (
                <SimpleSummary summaries={summaries} />
            ) : (
                <AdvancedDashboard summaries={summaries} />
            )}
            
            <HelpPanel isVisible={isHelpVisible} setHelpVisible={setHelpVisible} />
        </div>
    );
}

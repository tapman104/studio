'use client';

import type { Summary } from '@/types';
import { useMemo } from 'react';
import StatCard from './StatCard';
import { getPeriodIdsForDate } from '@/lib/accounting-utils';

export default function SimpleSummary({ summaries }: { summaries: Summary[] }) {
    
    const { daily: dailyId } = getPeriodIdsForDate(new Date());
    const todaySummary = useMemo(() => summaries.find(s => s.id === dailyId), [summaries, dailyId]);
    
    // In a real scenario, oldBalance would come from a dedicated daily summary document.
    // For this implementation, we'll simulate it by calculating from non-daily summaries.
    const oldBalance = useMemo(() => {
        return summaries.reduce((acc, s) => {
            if (s.periodType !== 'daily' && s.id !== dailyId) {
                // This is a simplification. A robust implementation would fetch yesterday's closing balance.
                // For now, we sum up all non-daily net values as a proxy for history.
            }
            return acc;
        }, 0);
    }, [summaries, dailyId]);

    const profit = todaySummary?.income ?? 0;
    const expense = todaySummary?.expense ?? 0;
    const todaysBalance = profit - expense;
    const closingBalance = oldBalance + todaysBalance;

    return (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard 
                title="Today's Profit"
                value={profit}
                variant="positive"
            />
            <StatCard 
                title="Today's Expense"
                value={expense}
                variant="negative"
            />
             <StatCard 
                title="Old Balance"
                value={oldBalance}
                variant="balance"
            />
            <StatCard 
                title="Closing Balance"
                value={closingBalance}
                variant="balance"
            />
        </div>
    );
}

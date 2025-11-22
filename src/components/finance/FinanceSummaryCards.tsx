'use client';
import { useMemo } from 'react';
import { DailySummary } from '@/types';
import { StatCard, StatCardSkeleton } from '@/components/finance/StatCard';
import { financeSummaryConfig } from '@/config/finance';

interface FinanceSummaryCardsProps {
  summary: DailySummary | null;
  isLoading: boolean;
}

export function FinanceSummarySkeleton() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
      {financeSummaryConfig.map(({ key }) => (
        <StatCardSkeleton key={key} />
      ))}
    </div>
  );
}

export function FinanceSummaryCards({ summary, isLoading }: FinanceSummaryCardsProps) {
  const safeSummary = useMemo(
    () =>
      summary ?? {
        oldBalance: 0,
        profit: 0,
        expense: 0,
        todaysBalance: 0,
        offlineTotal: 0,
        onlineTotal: 0,
        creditGiven: 0,
        closingBalance: 0,
      },
    [summary]
  );

  const summaryData = {
    openingBalance: safeSummary.oldBalance,
    todayProfit: safeSummary.profit,
    todayExpense: safeSummary.expense,
    todayNet: safeSummary.todaysBalance,
    cash: safeSummary.offlineTotal,
    online: safeSummary.onlineTotal,
    credit: safeSummary.creditGiven,
    closingBalance: safeSummary.closingBalance,
  };

  if (isLoading) {
    return <FinanceSummarySkeleton />;
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
      {financeSummaryConfig.map(({ key, label, color }) => (
        <StatCard
          key={key}
          label={label}
          value={summaryData[key as keyof typeof summaryData]}
          color={color}
          loading={isLoading}
        />
      ))}
    </div>
  );
}

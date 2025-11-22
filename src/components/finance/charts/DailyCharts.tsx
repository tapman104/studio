
'use client';
import { useMemo } from 'react';
import { DailySummary } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart';
import { Bar, BarChart, Pie, PieChart, Cell } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';

type DailyChartsProps = {
  summary: DailySummary | null;
};

export const DailyChartsSkeleton = () => (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
            <CardHeader>
                <Skeleton className="h-6 w-1/3" />
            </CardHeader>
            <CardContent>
                <Skeleton className="h-64 w-full" />
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <Skeleton className="h-6 w-1/2" />
                <Skeleton className="h-4 w-2/3 mt-1" />
            </CardHeader>
            <CardContent className="flex items-center justify-center">
                <Skeleton className="h-64 w-full" />
            </CardContent>
        </Card>
    </div>
);


const CHART_CONFIG_PROFIT_EXPENSE = {
  profit: { label: 'Profit', color: 'hsl(var(--chart-2))' },
  expense: { label: 'Expense', color: 'hsl(var(--chart-3))' },
};

const CHART_CONFIG_PAYMENT = {
    online: { label: 'Online', color: 'hsl(var(--chart-1))' },
    offline: { label: 'Cash', color: 'hsl(var(--chart-4))' },
    // credit: { label: 'Credit', color: 'hsl(var(--chart-5))' },
};

export function DailyCharts({ summary }: DailyChartsProps) {
    const profitExpenseData = useMemo(() => [
        { name: 'Today', profit: summary?.profit || 0, expense: summary?.expense || 0 },
    ], [summary?.profit, summary?.expense]);
      
    const paymentData = useMemo(() => [
        { name: 'online', value: summary?.onlineTotal || 0, fill: 'hsl(var(--chart-1))' },
        { name: 'offline', value: summary?.offlineTotal || 0, fill: 'hsl(var(--chart-4))' },
        // creditGiven is credit extended, not payment received. Removing from this chart to avoid confusion.
        // { name: 'credit', value: summary?.creditGiven || 0, fill: 'hsl(var(--chart-5))' },
    ].filter(item => item.value > 0), [summary?.onlineTotal, summary?.offlineTotal]);

  if (!summary) {
    return <DailyChartsSkeleton />;
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Profit vs Expense</CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer config={CHART_CONFIG_PROFIT_EXPENSE} className="h-64 w-full">
            <BarChart accessibilityLayer data={profitExpenseData}>
              <ChartTooltip content={<ChartTooltipContent />} />
              <ChartLegend content={<ChartLegendContent />} />
              <Bar dataKey="profit" fill="var(--color-profit)" radius={4} />
              <Bar dataKey="expense" fill="var(--color-expense)" radius={4} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Payment Methods</CardTitle>
          <CardDescription>Breakdown of incoming payments</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center">
            {paymentData.length > 0 ? (
                <ChartContainer config={CHART_CONFIG_PAYMENT} className="h-64 w-full">
                    <PieChart>
                    <ChartTooltip content={<ChartTooltipContent nameKey="name" hideLabel />} />
                    <Pie data={paymentData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                        {paymentData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                    </Pie>
                    <ChartLegend content={<ChartLegendContent nameKey="name" />} />
                    </PieChart>
                </ChartContainer>
            ) : (
                <div className="text-muted-foreground text-center py-10">No payment data for today.</div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}

'use client';

import { useMemo } from 'react';
import type { Summary } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getPeriodIdsForDate } from '@/functions/src/accounting';
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { format, parse } from 'date-fns';

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
};

function StatCard({ title, value, description }: { title: string, value: string, description?: string }) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
                {description && <p className="text-xs text-muted-foreground">{description}</p>}
            </CardContent>
        </Card>
    );
}

const chartConfig = {
  income: { label: "Income", color: "hsl(var(--chart-2))" },
  expense: { label: "Expense", color: "hsl(var(--chart-5))" },
  net: { label: "Net", color: "hsl(var(--chart-1))" },
} satisfies import('@/components/ui/chart').ChartConfig;


export default function FinanceDashboard({ summaries }: { summaries: Summary[] }) {
    
    const { daily: dailyId, weekly: weeklyId, monthly: monthlyId, yearly: yearlyId } = getPeriodIdsForDate(new Date());

    const getSummary = (id: string) => summaries.find(s => s.id === id);

    const today = getSummary(dailyId);
    const thisWeek = getSummary(weeklyId);
    const thisMonth = getSummary(monthlyId);
    const thisYear = getSummary(yearlyId);

    const monthlyData = useMemo(() => {
        return summaries
            .filter(s => s.periodType === 'monthly')
            .map(s => ({
                month: format(parse(s.period, 'yyyy-MM', new Date()), 'MMM'),
                income: s.income,
                expense: s.expense,
                net: s.net
            }))
            .reverse();
    }, [summaries]);
    
    return (
        <div className="space-y-6">
             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard title="Today's Net" value={formatCurrency(today?.net ?? 0)} description="Income - Expenses for today" />
                <StatCard title="This Week's Net" value={formatCurrency(thisWeek?.net ?? 0)} description="Net income for current week" />
                <StatCard title="This Month's Net" value={formatCurrency(thisMonth?.net ?? 0)} description="Net income for current month" />
                <StatCard title="This Year's Net" value={formatCurrency(thisYear?.net ?? 0)} description="Net income for current year" />
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <Card className="lg:col-span-4">
                    <CardHeader>
                        <CardTitle>Overview</CardTitle>
                    </CardHeader>
                    <CardContent className="pl-2">
                         <ChartContainer config={chartConfig} className="h-[300px] w-full">
                            <BarChart accessibilityLayer data={monthlyData}>
                               <CartesianGrid vertical={false} />
                                <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} />
                                <ChartTooltip content={<ChartTooltipContent />} />
                                <Legend />
                                <Bar dataKey="income" fill="var(--color-income)" radius={4} />
                                <Bar dataKey="expense" fill="var(--color-expense)" radius={4} />
                            </BarChart>
                        </ChartContainer>
                    </CardContent>
                </Card>
                 <Card className="lg:col-span-3">
                    <CardHeader>
                        <CardTitle>Net Income Trend</CardTitle>
                    </CardHeader>
                    <CardContent className="pl-2">
                         <ChartContainer config={chartConfig} className="h-[300px] w-full">
                            <LineChart accessibilityLayer data={monthlyData}>
                                <CartesianGrid vertical={false} />
                                <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} />
                                 <ChartTooltip content={<ChartTooltipContent />} />
                                <Legend />
                                <Line type="monotone" dataKey="net" stroke="var(--color-net)" strokeWidth={2} dot={false} />
                            </LineChart>
                        </ChartContainer>
                    </CardContent>
                </Card>
            </div>

        </div>
    )
}

'use client';

import { useMemo } from 'react';
import type { Summary } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { format, parse } from 'date-fns';

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
};

const chartConfig = {
  income: { label: "Income", color: "hsl(var(--chart-positive))" },
  expense: { label: "Expense", color: "hsl(var(--chart-negative))" },
  net: { label: "Net", color: "hsl(var(--chart-primary))" },
} satisfies import('@/components/ui/chart').ChartConfig;


export default function AdvancedDashboard({ summaries }: { summaries: Summary[] }) {
    
    const monthlyData = useMemo(() => {
        return summaries
            .filter(s => s.periodType === 'monthly')
            .map(s => ({
                month: format(parse(s.period, 'yyyy-MM', new Date()), 'MMM'),
                income: s.income,
                expense: s.expense,
                net: s.net
            }))
            .sort((a,b) => parse(a.month, 'MMM', new Date()).getTime() - parse(b.month, 'MMM', new Date()).getTime()); // Ensure chronological order
    }, [summaries]);
    
    return (
        <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
                <Card className="lg:col-span-4">
                    <CardHeader>
                        <CardTitle>Monthly Overview (Income vs Expense)</CardTitle>
                    </CardHeader>
                    <CardContent className="pl-2">
                         <ChartContainer config={chartConfig} className="h-[300px] w-full">
                            <BarChart accessibilityLayer data={monthlyData}>
                               <CartesianGrid vertical={false} />
                                <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} />
                                <YAxis tickFormatter={(value) => `$${value/1000}k`} />
                                <ChartTooltip content={<ChartTooltipContent currency="USD" />} />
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
                                 <YAxis tickFormatter={(value) => `$${value/1000}k`} />
                                 <ChartTooltip content={<ChartTooltipContent currency="USD" />} />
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

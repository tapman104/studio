'use client';

import type { Summary } from '@/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PageHeader } from './page-helpers';

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
};

function SummaryTable({ summaries, periodType }: { summaries: Summary[], periodType: Summary['periodType']}) {
    const filteredSummaries = summaries
        .filter(s => s.periodType === periodType)
        .sort((a, b) => a.period.localeCompare(b.period) * -1);

    return (
         <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Period</TableHead>
                    <TableHead className="text-right">Total Debits</TableHead>
                    <TableHead className="text-right">Total Credits</TableHead>
                    <TableHead className="text-right text-green-600">Income</TableHead>
                    <TableHead className="text-right text-red-600">Expense</TableHead>
                    <TableHead className="text-right">Net</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {filteredSummaries.length > 0 ? filteredSummaries.map(summary => (
                    <TableRow key={summary.id}>
                        <TableCell className="font-medium">{summary.period}</TableCell>
                        <TableCell className="text-right">{formatCurrency(summary.totalDebits)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(summary.totalCredits)}</TableCell>
                        <TableCell className="text-right text-green-600">{formatCurrency(summary.income)}</TableCell>
                        <TableCell className="text-right text-red-600">{formatCurrency(summary.expense)}</TableCell>
                        <TableCell className={`text-right font-semibold ${summary.net >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                            {formatCurrency(summary.net)}
                        </TableCell>
                    </TableRow>
                )) : (
                     <TableRow>
                        <TableCell colSpan={6} className="text-center h-48 text-muted-foreground">No {periodType} summaries found.</TableCell>
                    </TableRow>
                )}
            </TableBody>
        </Table>
    )
}

export default function ReportsClient({ summaries }: { summaries: Summary[] }) {

    return (
        <div className="space-y-6">
            <PageHeader title="Financial Reports" description="View aggregated financial summaries for different periods." />
            
            <Tabs defaultValue="daily">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="daily">Daily</TabsTrigger>
                    <TabsTrigger value="weekly">Weekly</TabsTrigger>
                    <TabsTrigger value="monthly">Monthly</TabsTrigger>
                    <TabsTrigger value="yearly">Yearly</TabsTrigger>
                </TabsList>
                
                <TabsContent value="daily">
                    <Card>
                        <CardHeader>
                            <CardTitle>Daily Summaries</CardTitle>
                        </CardHeader>
                        <CardContent>
                           <SummaryTable summaries={summaries} periodType="daily" />
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="weekly">
                     <Card>
                        <CardHeader>
                            <CardTitle>Weekly Summaries</CardTitle>
                        </CardHeader>
                        <CardContent>
                           <SummaryTable summaries={summaries} periodType="weekly" />
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="monthly">
                     <Card>
                        <CardHeader>
                            <CardTitle>Monthly Summaries</CardTitle>
                        </CardHeader>
                        <CardContent>
                           <SummaryTable summaries={summaries} periodType="monthly" />
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="yearly">
                     <Card>
                        <CardHeader>
                            <CardTitle>Yearly Summaries</CardTitle>
                        </CardHeader>
                        <CardContent>
                           <SummaryTable summaries={summaries} periodType="yearly" />
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    )
}

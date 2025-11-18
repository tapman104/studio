'use client';

import { useState } from 'react';
import type { LedgerEntry, Account } from '@/types';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { format } from 'date-fns';
import { PageHeader, PageSkeleton, NotLoggedIn, EmptyState, ErrorState } from '@/components/dashboard/finance/page-helpers';
import StatCard from '@/components/finance/StatCard';
import { useAuth } from '@/hooks/use-auth';
import { useLedger } from '@/hooks/use-finance';
import { Button } from '@/components/ui/button';
import { LedgerEntryDialog } from './LedgerEntryDialog';
import { PlusCircle } from 'lucide-react';


const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
};


export default function LedgerClient({ initialEntries, accounts, staffId }: { initialEntries: LedgerEntry[], accounts: Account[], staffId: string }) {
    
    const [entries, setEntries] = useState(initialEntries);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayEntries = entries.filter(e => new Date(e.date) >= today);
    const oldEntries = entries.filter(e => new Date(e.date) < today);

    // This is a simplified calculation for the UI layer.
    // The true double-entry logic is handled by backend summaries.
     const calculateSimplifiedBalance = (entries: LedgerEntry[]) => {
        return entries.reduce((acc, entry) => {
            // Simplified logic: income increases balance, expense decreases it.
            if (entry.simpleEntryType === 'income') {
                return acc + entry.amount;
            } else if (entry.simpleEntryType === 'expense') {
                return acc - entry.amount;
            }
            return acc; // For journal entries, etc., no change in this simple view
        }, 0);
    };

    const oldBalance = calculateSimplifiedBalance(oldEntries);
    
    const todayIncome = todayEntries
        .filter(e => e.simpleEntryType === 'income')
        .reduce((sum, e) => sum + e.amount, 0);
        
    const todayExpense = todayEntries
        .filter(e => e.simpleEntryType === 'expense')
        .reduce((sum, e) => sum + e.amount, 0);

    const totalBalance = oldBalance + todayIncome - todayExpense;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <PageHeader title="Daily Finance" description="A simplified view of your daily financial activity." />
                 <Button onClick={() => setIsDialogOpen(true)} size="sm" className="h-8 gap-1">
                    <PlusCircle className="h-3.5 w-3.5" />
                    <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add Entry</span>
                </Button>
            </div>
            
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard 
                    title="Today's Profit"
                    value={todayIncome}
                    variant="positive"
                />
                <StatCard 
                    title="Today's Expense"
                    value={todayExpense}
                    variant="negative"
                />
                 <StatCard 
                    title="Old Balance"
                    value={oldBalance}
                    variant="balance"
                />
                <StatCard 
                    title="Closing Balance"
                    value={totalBalance}
                    variant="balance"
                />
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Today's Transactions</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead className="text-right">Amount</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {todayEntries.length > 0 ? todayEntries.map(entry => (
                                <TableRow key={entry.id}>
                                    <TableCell>{format(new Date(entry.date), 'PP')}</TableCell>
                                    <TableCell>{entry.narration}</TableCell>
                                    <TableCell>
                                        <span className={`capitalize px-2 py-1 text-xs rounded-full ${
                                            entry.simpleEntryType === 'income'
                                            ? 'bg-positive/10 text-positive-foreground'
                                            : 'bg-negative/10 text-negative-foreground'
                                        }`}>
                                            {entry.simpleEntryType}
                                        </span>
                                    </TableCell>
                                    <TableCell className={`text-right font-medium ${
                                        entry.simpleEntryType === 'income' ? 'text-positive' : 'text-negative'
                                    }`}>
                                        {entry.simpleEntryType === 'income' ? '+' : '-'} {formatCurrency(Math.abs(entry.amount))}
                                    </TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-24 text-center">
                                        No transactions recorded for today.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
             <LedgerEntryDialog
                isOpen={isDialogOpen}
                setIsOpen={setIsDialogOpen}
                staffId={staffId}
                accounts={accounts}
            />

        </div>
    )
}
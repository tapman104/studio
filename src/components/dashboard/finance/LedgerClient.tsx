'use client';

import { useState } from 'react';
import type { LedgerEntry, Account } from '@/types';
import { format } from 'date-fns';
import { PageHeader } from '@/components/dashboard/finance/page-helpers';
import { Button } from '@/components/ui/button';
import { LedgerEntryDialog } from './LedgerEntryDialog';
import { PlusCircle } from 'lucide-react';
import SummaryCard from './SummaryCard';
import TransactionItem from './TransactionItem';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function LedgerClient({ initialEntries, accounts, staffId }: { initialEntries: LedgerEntry[], accounts: Account[], staffId: string }) {
    
    const [entries] = useState(initialEntries);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayEntries = entries.filter(e => new Date(e.date) >= today);
    const oldEntries = entries.filter(e => new Date(e.date) < today);

     const calculateSimplifiedBalance = (entries: LedgerEntry[]) => {
        return entries.reduce((acc, entry) => {
            if (entry.simpleEntryType === 'income') {
                return acc + entry.amount;
            } else if (entry.simpleEntryType === 'expense') {
                return acc - entry.amount;
            }
            return acc;
        }, 0);
    };

    const oldBalance = calculateSimplifiedBalance(oldEntries);
    
    const todayIncome = todayEntries
        .filter(e => e.simpleEntryType === 'income')
        .reduce((sum, e) => sum + e.amount, 0);
        
    const todayExpense = todayEntries
        .filter(e => e.simpleEntryType === 'expense')
        .reduce((sum, e) => sum + e.amount, 0);

    const todaysBalance = todayIncome - todayExpense;
    const totalBalance = oldBalance + todaysBalance;

    return (
        <div className="w-full text-white min-h-screen">
            <div className="flex items-center justify-between mb-8">
                <PageHeader title="Daily Finance" description="A simplified view of your daily financial activity." />
                 <Button onClick={() => setIsDialogOpen(true)} size="sm" className="h-9 gap-2 bg-primary hover:bg-primary/90 text-primary-foreground">
                    <PlusCircle className="h-4 w-4" />
                    <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add Entry</span>
                </Button>
            </div>
            
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 mb-8">
                <SummaryCard title="Old Balance" amount={oldBalance} variant="balance" />
                <SummaryCard title="Today's Profit" amount={todayIncome} variant="positive" />
                <SummaryCard title="Today's Expense" amount={todayExpense} variant="negative" />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 mb-8">
                <SummaryCard title="Today's Balance" amount={todaysBalance} variant="balance" />
                <SummaryCard title="Net Balance" amount={totalBalance} variant="balance" />
                <SummaryCard title="Closing Balance" amount={totalBalance} variant="balance" />
            </div>

            <div>
                <h3 className="text-xl font-bold mb-4 font-headline">Today's Transactions</h3>
                {todayEntries.length > 0 ? (
                    <ScrollArea className="h-[400px] pr-4">
                        <div className="space-y-3">
                        {todayEntries.map(entry => (
                            <TransactionItem key={entry.id} entry={entry} />
                        ))}
                        </div>
                    </ScrollArea>
                ) : (
                    <div className="flex items-center justify-center h-40 rounded-xl border border-dashed border-white/20 text-white/50">
                        No transactions recorded for today.
                    </div>
                )}
            </div>
            
             <LedgerEntryDialog
                isOpen={isDialogOpen}
                setIsOpen={setIsDialogOpen}
                staffId={staffId}
                accounts={accounts}
            />

        </div>
    )
}

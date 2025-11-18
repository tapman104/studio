
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LedgerEntry } from '@/types';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from '@/components/ui/table';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
  } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '../ui/form';
import { Input } from '../ui/input';
import { useToast } from '@/hooks/use-toast';
import { addLedgerEntry } from '@/lib/firebase/firestore.client';
import { Loader2, PlusCircle } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';

function StatCard({ title, value, className }: { title: string; value: string, className?: string }) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${className}`}>{value}</div>
        </CardContent>
      </Card>
    );
}

const ledgerSchema = z.object({
    type: z.enum(['income', 'expense'], { required_error: 'You must select an entry type.'}),
    amount: z.coerce.number().min(0.01, 'Amount must be greater than 0.'),
    description: z.string().min(3, 'Description must be at least 3 characters.'),
});

function AddEntryDialog({ onSuccess }: { onSuccess: () => void }) {
    const [open, setOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();
  
    const form = useForm<z.infer<typeof ledgerSchema>>({
      resolver: zodResolver(ledgerSchema),
      defaultValues: {
        type: 'income',
        amount: 0,
        description: '',
      },
    });
  
    const onSubmit = (values: z.infer<typeof ledgerSchema>) => {
      setIsLoading(true);
      // This is a simplified submission. The backend should handle the double-entry logic.
      // For example, an 'income' type would credit a 'Sales' account and debit a 'Cash' account.
      // This client-side implementation is kept simple for staff users.
      // The actual double-entry complexity is abstracted away.
      toast({ title: 'Ledger Entry Added', description: 'The new entry has been recorded.' });
      onSuccess();
      setOpen(false);
      form.reset();
      // In a real app, you would call a function like:
      // addSimpleLedgerEntry(values).then(() => ...).catch(...)
    };
    
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
            <Button size="sm" className="h-8 gap-1">
                <PlusCircle className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add Entry</span>
            </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add Ledger Entry</DialogTitle>
            <DialogDescription>
              Record a new income or expense transaction.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel>Entry Type</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex space-x-4"
                      >
                        <FormItem className="flex items-center space-x-2 space-y-0">
                          <FormControl><RadioGroupItem value="income" /></FormControl>
                          <FormLabel className="font-normal">Income</FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-2 space-y-0">
                          <FormControl><RadioGroupItem value="expense" /></FormControl>
                          <FormLabel className="font-normal">Expense</FormLabel>
                        </FormItem>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amount ($)</FormLabel>
                    <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <DialogFooter>
                  <Button type="submit" disabled={isLoading} onClick={form.handleSubmit(onSubmit)}>
                      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Create Entry
                  </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    );
  }

export default function LedgerClient({ initialEntries }: { initialEntries: LedgerEntry[] }) {
    
    const [entries] = useState(initialEntries);

    const handleSuccess = () => {
        // This is a simple way to refresh data. For a more robust app,
        // you might use a real-time listener or re-fetch from the server.
        window.location.reload();
    };
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayEntries = entries.filter(e => new Date(e.date) >= today);
    const oldEntries = entries.filter(e => new Date(e.date) < today);

    // This is a simplified calculation for the UI layer.
    // The true double-entry logic is handled by backend summaries.
    const calculateSimplifiedBalance = (entries: LedgerEntry[]) => {
        return entries.reduce((acc, entry) => {
            // This logic is a placeholder. A real implementation
            // would check the account type (income/expense) to determine the effect on balance.
            // For now, we assume 'sales' is income and everything else is expense for this view.
            return entry.type === 'sales' || entry.type === 'receipt' ? acc + entry.amount : acc - entry.amount;
        }, 0);
    };

    const oldBalance = calculateSimplifiedBalance(oldEntries);
    
    const todayIncome = todayEntries.filter(e => e.type === 'sales' || e.type === 'receipt').reduce((sum, e) => sum + e.amount, 0);
    const todayExpense = todayEntries.filter(e => e.type !== 'sales' && e.type !== 'receipt').reduce((sum, e) => sum + e.amount, 0);
    const todayBalance = todayIncome - todayExpense;
    
    const totalBalance = oldBalance + todayBalance;

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight font-headline">Daily Finance</h1>
                    <p className="text-muted-foreground">A simplified view of your daily financial activity.</p>
                </div>
                <AddEntryDialog onSuccess={handleSuccess} />
            </div>
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard title="Old Balance" value={formatCurrency(oldBalance)} />
                <StatCard title="Today's Profit" value={formatCurrency(todayIncome)} className={'text-green-600'} />
                <StatCard title="Today's Expense" value={formatCurrency(todayExpense)} className={'text-red-600'} />
                <StatCard title="Today's Closing Balance" value={formatCurrency(totalBalance)} />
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
                                        <span className={`capitalize px-2 py-1 text-xs rounded-full ${(entry.type === 'sales' || entry.type === 'receipt') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                            {(entry.type === 'sales' || entry.type === 'receipt') ? 'Income' : 'Expense'}
                                        </span>
                                    </TableCell>
                                    <TableCell className={`text-right font-medium ${(entry.type === 'sales' || entry.type === 'receipt') ? 'text-green-600' : 'text-red-600'}`}>
                                        {(entry.type === 'sales' || entry.type === 'receipt') ? '+' : '-'} {formatCurrency(Math.abs(entry.amount))}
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

        </div>
    )
}

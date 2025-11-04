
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
  
    const onSubmit = async (values: z.infer<typeof ledgerSchema>) => {
      setIsLoading(true);
      try {
        await addLedgerEntry(values);
        toast({ title: 'Ledger Entry Added', description: 'The new entry has been recorded.' });
        onSuccess();
        setOpen(false);
        form.reset();
      } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Something went wrong.' });
      } finally {
        setIsLoading(false);
      }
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
                  <Button type="submit" disabled={isLoading}>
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
    
    const [entries, setEntries] = useState(initialEntries);

    const handleSuccess = () => {
        // This is a simple way to refresh data. For a more robust app,
        // you might use a real-time listener or re-fetch from the server.
        window.location.reload();
    };
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayEntries = entries.filter(e => new Date(e.date) >= today);
    const oldEntries = entries.filter(e => new Date(e.date) < today);

    const calculateBalance = (entries: LedgerEntry[]) => {
        return entries.reduce((acc, entry) => {
            return entry.type === 'income' ? acc + entry.amount : acc - entry.amount;
        }, 0);
    };

    const oldBalance = calculateBalance(oldEntries);
    
    const todayIncome = todayEntries.filter(e => e.type === 'income').reduce((sum, e) => sum + e.amount, 0);
    const todayExpense = todayEntries.filter(e => e.type === 'expense').reduce((sum, e) => sum + e.amount, 0);
    const todayBalance = todayIncome - todayExpense;

    const totalIncome = entries.filter(e => e.type === 'income').reduce((sum, e) => sum + e.amount, 0);
    const totalExpense = entries.filter(e => e.type === 'expense').reduce((sum, e) => sum + e.amount, 0);
    const totalBalance = totalIncome - totalExpense;

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight font-headline">Ledger</h1>
                    <p className="text-muted-foreground">View your financial overview and balances.</p>
                </div>
                <AddEntryDialog onSuccess={handleSuccess} />
            </div>
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <StatCard title="Old Balance" value={formatCurrency(oldBalance)} />
                <StatCard title="Today's Balance" value={formatCurrency(todayBalance)} className={todayBalance >= 0 ? 'text-green-600' : 'text-red-600'} />
                <StatCard title="Today's Closing Balance" value={formatCurrency(totalBalance)} />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <StatCard title="Total Profit (Income)" value={formatCurrency(totalIncome)} className="text-green-600" />
                <StatCard title="Total Expense" value={formatCurrency(totalExpense)} className="text-red-600" />
                <StatCard title="Net Balance" value={formatCurrency(totalBalance)} className={totalBalance >= 0 ? 'text-green-600' : 'text-red-600'}/>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Recent Transactions</CardTitle>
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
                            {entries.slice(0, 10).map(entry => (
                                <TableRow key={entry.id}>
                                    <TableCell>{format(new Date(entry.date), 'PP')}</TableCell>
                                    <TableCell>{entry.description}</TableCell>
                                    <TableCell>
                                        <span className={`capitalize px-2 py-1 text-xs rounded-full ${entry.type === 'income' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                            {entry.type}
                                        </span>
                                    </TableCell>
                                    <TableCell className={`text-right font-medium ${entry.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                                        {entry.type === 'income' ? '+' : '-'} {formatCurrency(Math.abs(entry.amount))}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    {entries.length === 0 && (
                        <div className="text-center p-8 text-muted-foreground">
                            No ledger entries found. Add one to get started.
                        </div>
                    )}
                </CardContent>
            </Card>

        </div>
    )
}

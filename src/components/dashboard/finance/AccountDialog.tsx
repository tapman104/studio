'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { addAccount, updateAccount } from '@/lib/firebase/firestore.client';
import type { Account, AccountType, BalanceType } from '@/types';
import { Loader2 } from 'lucide-react';

const accountSchema = z.object({
    name: z.string().min(3, 'Account name must be at least 3 characters.'),
    type: z.enum(["Assets", "Liabilities", "Equity", "Income", "Expenses"], { required_error: "You must select an account type."}),
    openingBalance: z.coerce.number().min(0, 'Opening balance cannot be negative.'),
    openingBalanceType: z.enum(['debit', 'credit'], { required_error: "You must select a balance type."}),
    isControlAccount: z.boolean().default(false),
    isReconciliationAccount: z.boolean().default(false),
});

type AccountDialogProps = {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    account?: Account;
    staffId: string;
};

export function AccountDialog({ isOpen, setIsOpen, account, staffId }: AccountDialogProps) {
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();

    const form = useForm<z.infer<typeof accountSchema>>({
        resolver: zodResolver(accountSchema),
        defaultValues: {
            name: '',
            type: 'Assets',
            openingBalance: 0,
            openingBalanceType: 'debit',
            isControlAccount: false,
            isReconciliationAccount: false
        }
    });

    useEffect(() => {
        if (account) {
            form.reset({
                name: account.name,
                type: account.type,
                openingBalance: account.openingBalance,
                openingBalanceType: account.openingBalanceType,
                isControlAccount: account.isControlAccount,
                isReconciliationAccount: account.isReconciliationAccount
            });
        } else {
            form.reset({
                name: '',
                type: 'Assets',
                openingBalance: 0,
                openingBalanceType: 'debit',
                isControlAccount: false,
                isReconciliationAccount: false
            });
        }
    }, [account, form, isOpen]);


    const onSubmit = async (values: z.infer<typeof accountSchema>) => {
        setIsLoading(true);
        try {
            if (account) {
                await updateAccount(staffId, account.id, values);
                toast({ title: 'Account Updated', description: `Account "${values.name}" has been updated.` });
            } else {
                await addAccount(staffId, values);
                toast({ title: 'Account Created', description: `Account "${values.name}" has been added to the chart.` });
            }
            setIsOpen(false);
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error', description: error.message || 'An unexpected error occurred.' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="sm:max-w-[480px]">
                <DialogHeader>
                    <DialogTitle>{account ? 'Edit Account' : 'Create New Account'}</DialogTitle>
                    <DialogDescription>
                        {account ? `Update the details for "${account.name}".` : 'Add a new account to your chart of accounts.'}
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                        <FormField control={form.control} name="name" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Account Name</FormLabel>
                                <FormControl><Input {...field} placeholder="e.g., Cash, Sales Income" /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}/>

                        <FormField control={form.control} name="type" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Account Type</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue placeholder="Select an account type" /></SelectTrigger></FormControl>
                                    <SelectContent>
                                        {(["Assets", "Liabilities", "Equity", "Income", "Expenses"] as AccountType[]).map(type => (
                                            <SelectItem key={type} value={type}>{type}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}/>

                        <div className="grid grid-cols-2 gap-4">
                            <FormField control={form.control} name="openingBalance" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Opening Balance</FormLabel>
                                    <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                             <FormField control={form.control} name="openingBalanceType" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Balance Type</FormLabel>
                                     <FormControl>
                                      <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex items-center h-10">
                                        <FormItem className="flex items-center space-x-2 space-y-0">
                                          <FormControl><RadioGroupItem value="debit" /></FormControl>
                                          <FormLabel className="font-normal capitalize">Debit</FormLabel>
                                        </FormItem>
                                        <FormItem className="flex items-center space-x-2 space-y-0">
                                          <FormControl><RadioGroupItem value="credit" /></FormControl>
                                          <FormLabel className="font-normal capitalize">Credit</FormLabel>
                                        </FormItem>
                                      </RadioGroup>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                        </div>

                         <div className="flex space-x-6 pt-2">
                             <FormField control={form.control} name="isControlAccount" render={({ field }) => (
                                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                                    <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                                    <div className="space-y-1 leading-none">
                                        <FormLabel>Control Account</FormLabel>
                                        <p className="text-sm text-muted-foreground">Links to subsidiary ledgers like Accounts Receivable.</p>
                                    </div>
                                </FormItem>
                             )}/>
                              <FormField control={form.control} name="isReconciliationAccount" render={({ field }) => (
                                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                                    <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                                    <div className="space-y-1 leading-none">
                                        <FormLabel>Reconciliation</FormLabel>
                                        <p className="text-sm text-muted-foreground">Requires reconciliation, like a bank account.</p>
                                    </div>
                                </FormItem>
                             )}/>
                         </div>

                        <DialogFooter>
                            <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>Cancel</Button>
                            <Button type="submit" disabled={isLoading}>
                                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {account ? 'Save Changes' : 'Create Account'}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}

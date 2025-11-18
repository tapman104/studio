'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { addLedgerEntry, updateLedgerEntry } from '@/lib/firebase/firestore.client';
import type { LedgerEntry, LedgerEntryType, Account } from '@/types';
import { Loader2, Calendar as CalendarIcon } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

const entrySchema = z.object({
    date: z.date({ required_error: "A date is required."}),
    narration: z.string().min(3, 'Narration must be at least 3 characters.'),
    amount: z.coerce.number().min(0.01, 'Amount must be greater than zero.'),
    
    // For simple view
    simpleEntryType: z.enum(['income', 'expense']).optional(),

    // For advanced view
    debitAccountId: z.string().optional(),
    creditAccountId: z.string().optional(),
    type: z.enum(["journal", "payment", "receipt", "contra", "sales", "purchase"], { required_error: "You must select a type."}),
}).refine(data => {
    // In advanced mode, both accounts are required and must be different
    if (!data.simpleEntryType) {
        return data.debitAccountId && data.creditAccountId && data.debitAccountId !== data.creditAccountId;
    }
    return true;
}, {
    message: "Debit and Credit accounts must be selected and cannot be the same.",
    path: ["creditAccountId"], 
});


type LedgerEntryDialogProps = {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    entry?: LedgerEntry;
    staffId: string;
    accounts: Account[];
};

export function LedgerEntryDialog({ isOpen, setIsOpen, entry, staffId, accounts }: LedgerEntryDialogProps) {
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();
    const [isSimpleView, setIsSimpleView] = useState(!entry);

    const form = useForm<z.infer<typeof entrySchema>>({
        resolver: zodResolver(entrySchema),
        defaultValues: {
            date: new Date(),
            narration: '',
            amount: 0,
            simpleEntryType: 'income',
            debitAccountId: '',
            creditAccountId: '',
            type: 'journal'
        }
    });

    useEffect(() => {
        if (isOpen) {
             setIsSimpleView(!entry); // Default to simple view for new entries, advanced for editing
            form.reset(entry ? {
                ...entry,
                date: new Date(entry.date)
            } : {
                date: new Date(),
                narration: '',
                amount: 0,
                simpleEntryType: 'income',
                debitAccountId: '',
                creditAccountId: '',
                type: 'journal'
            });
        }
    }, [entry, form, isOpen]);


    const onSubmit = async (values: z.infer<typeof entrySchema>) => {
        setIsLoading(true);

        let debitAccountId = values.debitAccountId;
        let creditAccountId = values.creditAccountId;
        let ledgerType = values.type;

        // Simplified logic: auto-assign accounts for simple view
        if (isSimpleView && values.simpleEntryType) {
            const cashAccount = accounts.find(a => a.name.toLowerCase() === 'cash');
            
            if (values.simpleEntryType === 'income') {
                const salesAccount = accounts.find(a => a.name.toLowerCase() === 'sales income');
                if (!cashAccount || !salesAccount) {
                    toast({variant: 'destructive', title: "Missing default accounts", description: "Please ensure 'Cash' and 'Sales Income' accounts exist."});
                    setIsLoading(false);
                    return;
                }
                debitAccountId = cashAccount.id; // Cash increases (debit)
                creditAccountId = salesAccount.id; // Income increases (credit)
                ledgerType = 'sales';
            } else { // Expense
                const expenseAccount = accounts.find(a => a.name.toLowerCase() === 'miscellaneous expense');
                 if (!cashAccount || !expenseAccount) {
                    toast({variant: 'destructive', title: "Missing default accounts", description: "Please ensure 'Cash' and 'Miscellaneous Expense' accounts exist."});
                    setIsLoading(false);
                    return;
                }
                debitAccountId = expenseAccount.id; // Expense increases (debit)
                creditAccountId = cashAccount.id; // Cash decreases (credit)
                ledgerType = 'purchase';
            }
        }
        
        if (!debitAccountId || !creditAccountId) {
             toast({variant: 'destructive', title: "Account selection invalid", description: "Please select valid debit and credit accounts in Advanced view."});
             setIsLoading(false);
             return;
        }

        const submissionData = {
            date: format(values.date, 'yyyy-MM-dd'),
            narration: values.narration,
            amount: values.amount,
            debitAccountId,
            creditAccountId,
            type: ledgerType,
            simpleEntryType: values.simpleEntryType, // Keep this for context
        };

        try {
            if (entry) {
                await updateLedgerEntry(staffId, entry.id, submissionData);
                toast({ title: 'Entry Updated' });
            } else {
                await addLedgerEntry(staffId, submissionData);
                toast({ title: 'Entry Created' });
            }
            setIsOpen(false);
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error', description: error.message });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{entry ? 'Edit Entry' : 'Create New Ledger Entry'}</DialogTitle>
                    <DialogDescription>
                        Record a financial transaction. Switch to Advanced for double-entry mode.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                        
                         <FormField control={form.control} name="narration" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Narration / Description</FormLabel>
                                <FormControl><Textarea {...field} placeholder="e.g., Office supplies purchase" /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}/>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <FormField control={form.control} name="date" render={({ field }) => (
                                <FormItem className="flex flex-col">
                                    <FormLabel>Date</FormLabel>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                        <FormControl>
                                            <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                            {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                            </Button>
                                        </FormControl>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                                        </PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            <FormField control={form.control} name="amount" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Amount</FormLabel>
                                    <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                        </div>
                        
                        {/* --- View Switcher --- */}
                        {!entry && (
                             <RadioGroup defaultValue={isSimpleView ? 'simple' : 'advanced'} onValueChange={(v) => setIsSimpleView(v === 'simple')} className="flex space-x-2 border rounded-md p-1 w-min">
                                <RadioGroupItem value="simple" id="simple" className="sr-only" />
                                <Label htmlFor="simple" className={cn("px-3 py-1.5 rounded-md text-xs cursor-pointer", isSimpleView && "bg-muted font-semibold")}>Simple</Label>
                                <RadioGroupItem value="advanced" id="advanced" className="sr-only" />
                                <Label htmlFor="advanced" className={cn("px-3 py-1.5 rounded-md text-xs cursor-pointer", !isSimpleView && "bg-muted font-semibold")}>Advanced</Label>
                            </RadioGroup>
                        )}
                       

                        {isSimpleView ? (
                             <FormField control={form.control} name="simpleEntryType" render={({ field }) => (
                                <FormItem className="space-y-3">
                                    <FormLabel>Transaction Type</FormLabel>
                                    <FormControl>
                                    <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex space-x-4">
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
                            )}/>
                        ) : (
                            <div className="space-y-4 pt-2 border-t">
                                <FormField control={form.control} name="debitAccountId" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Debit Account (Increase)</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl><SelectTrigger><SelectValue placeholder="Select account to debit" /></SelectTrigger></FormControl>
                                            <SelectContent>
                                                {accounts.map(acc => <SelectItem key={acc.id} value={acc.id}>{acc.name} ({acc.type})</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                
                                <FormField control={form.control} name="creditAccountId" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Credit Account (Decrease)</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl><SelectTrigger><SelectValue placeholder="Select account to credit" /></SelectTrigger></FormControl>
                                            <SelectContent>
                                                {accounts.map(acc => <SelectItem key={acc.id} value={acc.id}>{acc.name} ({acc.type})</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                
                                <FormField control={form.control} name="type" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Entry Type</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl><SelectTrigger><SelectValue placeholder="Select an entry type" /></SelectTrigger></FormControl>
                                            <SelectContent>
                                                {(["journal", "payment", "receipt", "contra", "sales", "purchase"] as LedgerEntryType[]).map(type => (
                                                    <SelectItem key={type} value={type} className="capitalize">{type}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                            </div>
                        )}

                        <DialogFooter>
                            <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>Cancel</Button>
                            <Button type="submit" disabled={isLoading}>
                                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {entry ? 'Save Changes' : 'Create Entry'}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}

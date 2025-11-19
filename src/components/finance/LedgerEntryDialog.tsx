
'use client';
import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { CalendarIcon, Loader2 } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { useLedgerActions } from '@/hooks/use-finance';
import { useToast } from '@/hooks/use-toast';
import { LedgerEntry, PaymentMethod, PaymentType } from '@/types';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Label } from '../ui/label';

const categoryPresets = [
    { label: "Sales", emoji: "💰" },
    { label: "Service", emoji: "🛠️" },
    { label: "Purchase", emoji: "🛒" },
    { label: "Salary", emoji: "👥" },
    { label: "Rent", emoji: "🏠" },
    { label: "Utilities", emoji: "💡" },
    { label: "Marketing", emoji: "📢" },
    { label: "Misc", emoji: "📦" },
];

const formSchema = z.object({
  amount: z.coerce.number().min(0.01, 'Amount must be greater than 0.'),
  note: z.string().optional(),
  date: z.date(),
  category: z.string().min(1, 'Category is required.'),
  // simple view fields
  simpleEntryType: z.enum(['profit', 'expense']).optional(),
  // advanced view fields
  type: z.enum(['profit', 'expense']),
  paymentType: z.enum(['online', 'offline', 'credit']),
  paymentMethod: z.enum(['cash', 'upi', 'wallet', 'card', 'bank-transfer', 'customer-credit', 'supplier-credit']),
});

type LedgerEntryDialogProps = {
  staffId: string;
  entry?: LedgerEntry | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // For quick entry
  quickEntryType?: 'profit' | 'expense';
  quickEntryPayment?: { type: PaymentType; method: PaymentMethod };
};

export function LedgerEntryDialog({
  staffId,
  entry,
  open,
  onOpenChange,
  quickEntryType,
  quickEntryPayment,
}: LedgerEntryDialogProps) {
  const [isSimpleView, setIsSimpleView] = useState(true);
  const { addEntry, updateEntry, loading } = useLedgerActions(staffId);
  const { toast } = useToast();

  const isEditMode = !!entry;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: useMemo(() => {
        const defaults = {
            amount: entry?.amount || 0,
            note: entry?.note || '',
            date: entry?.date ? entry.date.toDate() : new Date(),
            category: entry?.category || '',
            type: entry?.type || quickEntryType || 'profit',
            paymentType: entry?.paymentType || quickEntryPayment?.type || 'offline',
            paymentMethod: entry?.paymentMethod || quickEntryPayment?.method || 'cash',
            simpleEntryType: entry?.type || quickEntryType || 'profit',
        };
        // sync simple and advanced fields
        if(quickEntryType) defaults.type = quickEntryType;
        if(quickEntryPayment) {
            defaults.paymentType = quickEntryPayment.type;
            defaults.paymentMethod = quickEntryPayment.method;
        }
        return defaults;
    }, [entry, quickEntryType, quickEntryPayment])
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      const entryData = {
        ...values,
        type: isSimpleView ? values.simpleEntryType! : values.type,
      };

      if (isEditMode) {
        await updateEntry(entry.id, entryData);
        toast({ title: 'Entry Updated' });
      } else {
        await addEntry(entryData);
        toast({ title: 'Entry Added' });
      }
      onOpenChange(false);
      form.reset();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'An error occurred',
        description: error.message,
      });
    }
  };

  const paymentType = form.watch('paymentType');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit' : 'Create New'} Ledger Entry</DialogTitle>
          <DialogDescription>
            Record a financial transaction. Switch to Advanced for double-entry mode.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            
            <div className="grid grid-cols-2 gap-4">
                <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                        <FormItem className="flex flex-col">
                        <FormLabel>Date</FormLabel>
                        <Popover>
                            <PopoverTrigger asChild>
                            <FormControl>
                                <Button
                                variant={"outline"}
                                className={cn(
                                    "pl-3 text-left font-normal",
                                    !field.value && "text-muted-foreground"
                                )}
                                >
                                {field.value ? (
                                    format(field.value, "PPP")
                                ) : (
                                    <span>Pick a date</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                            </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={field.onChange}
                                disabled={(date) =>
                                date > new Date() || date < new Date("1900-01-01")
                                }
                                initialFocus
                            />
                            </PopoverContent>
                        </Popover>
                        <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="amount"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Amount</FormLabel>
                        <FormControl>
                            <Input type="number" placeholder="0.00" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
            
            <FormField
              control={form.control}
              name="note"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Narration / Description</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Sold screen guard" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <div className="flex flex-wrap gap-2">
                    {categoryPresets.map(cat => (
                        <Button
                            type="button"
                            key={cat.label}
                            variant={field.value === cat.label ? 'default' : 'outline'}
                            onClick={() => field.onChange(cat.label)}
                            className="text-xs h-8"
                        >
                            {cat.emoji} {cat.label}
                        </Button>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {isSimpleView ? (
                 <FormField
                    control={form.control}
                    name="simpleEntryType"
                    render={({ field }) => (
                        <FormItem className="space-y-3">
                        <FormLabel>Transaction Type</FormLabel>
                        <FormControl>
                            <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="flex space-x-1"
                            >
                            <FormItem className="flex items-center space-x-3 space-y-0">
                                <FormControl>
                                <RadioGroupItem value="profit" />
                                </FormControl>
                                <FormLabel className="font-normal">Income</FormLabel>
                            </FormItem>
                            <FormItem className="flex items-center space-x-3 space-y-0">
                                <FormControl>
                                <RadioGroupItem value="expense" />
                                </FormControl>
                                <FormLabel className="font-normal">Expense</FormLabel>
                            </FormItem>
                            </RadioGroup>
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            ) : (
                <>
                {/* Advanced Fields Here */}
                </>
            )}

            <DialogFooter className="pt-4">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isEditMode ? 'Save Changes' : 'Create Entry'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

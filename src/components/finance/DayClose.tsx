
'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format } from 'date-fns';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useLedgerActions } from '@/hooks/use-finance';
import { DailySummary } from '@/types';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Loader2, Lock, Printer } from 'lucide-react';
import { ThermalPrint } from './ThermalPrint';

type DayCloseProps = {
  staffId: string;
  summary: DailySummary;
};

const formSchema = z.object({
  closingBalance: z.coerce.number().min(0, 'Closing balance must be a positive number.'),
});

export function DayClose({ staffId, summary }: DayCloseProps) {
  const [open, setOpen] = useState(false);
  const [showPrint, setShowPrint] = useState(false);
  const { closeDay, loading } = useLedgerActions(staffId);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      closingBalance: summary.closingBalance,
    },
  });

  const handleDayClose = async (values: z.infer<typeof formSchema>) => {
    if (summary.closingBalance !== values.closingBalance) {
      if (!confirm('The entered closing balance does not match the system calculated balance. Are you sure you want to proceed? This will create a discrepancy entry.')) {
        return;
      }
    }

    try {
      await closeDay(new Date(summary.date), values.closingBalance);
      toast({
        title: 'Day Closed Successfully',
        description: `The books for ${format(new Date(summary.date), 'PPP')} are now locked.`,
      });
      setOpen(false);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error Closing Day',
        description: error.message || 'An unexpected error occurred.',
      });
    }
  };

  const handlePrint = () => {
    setShowPrint(true);
    setTimeout(() => {
        window.print();
        setShowPrint(false);
    }, 100)
  }

  if (summary.isClosed) {
    return (
        <>
            <Button variant="secondary" size="sm" onClick={handlePrint} >
                <Printer className="h-4 w-4 mr-2" />
                Print Slip
            </Button>
            {showPrint && <ThermalPrint summary={summary} />}
        </>
    );
  }

  return (
    <>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger asChild>
          <Button size="sm" variant="destructive">
            <Lock className="h-4 w-4 mr-2" />
            Close Day
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleDayClose)}>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure you want to close the day?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will lock all entries for {format(new Date(summary.date), 'PPP')}. This action cannot be undone. Please verify the physical cash balance before proceeding.
                </AlertDialogDescription>
              </AlertDialogHeader>
              
              <div className="py-4 space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>System Balance: <span className="font-bold">₹{summary.closingBalance.toFixed(2)}</span></div>
                </div>
                <FormField
                    control={form.control}
                    name="closingBalance"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Physical Closing Balance</FormLabel>
                        <FormControl>
                            <Input type="number" placeholder="Enter final cash balance" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
              </div>

              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <Button type="submit" disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Confirm & Close Day
                </Button>
              </AlertDialogFooter>
            </form>
          </Form>
        </AlertDialogContent>
      </AlertDialog>
      {showPrint && <ThermalPrint summary={summary} />}
    </>
  );
}

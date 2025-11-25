
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { createRepairOrder } from '@/lib/firebase/firestore.client';
import type { RepairOrder, User } from '@/types';
import { Loader2 } from 'lucide-react';

type CreateOrderDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customers: User[];
  onOrderCreated: (order: RepairOrder) => void;
};

const formSchema = z.object({
  userId: z.string().min(1, 'Please select a customer.'),
  deviceType: z.enum(['mobile', 'laptop', 'tablet', 'other']),
  deviceBrand: z.string().min(2, 'Brand is required.'),
  deviceModel: z.string().min(2, 'Model is required.'),
  issueDescription: z.string().min(10, 'Please provide a detailed issue description.'),
});

export function CreateOrderDialog({ open, onOpenChange, customers, onOrderCreated }: CreateOrderDialogProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      userId: '',
      deviceType: 'mobile',
      deviceBrand: '',
      deviceModel: '',
      issueDescription: '',
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);
    try {
      const selectedCustomer = customers.find(c => c.uid === values.userId);
      if (!selectedCustomer) {
        throw new Error('Invalid customer selected.');
      }
      
      const newOrderData = {
        ...values,
        userName: selectedCustomer.displayName || selectedCustomer.name || 'Unknown',
      };

      const newDocRef = await createRepairOrder(newOrderData);
      
      onOrderCreated({ id: newDocRef.id, ...newOrderData } as RepairOrder);
      toast({ title: 'Order Created', description: 'The new repair order has been created.' });
      form.reset();
      onOpenChange(false);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Creation Failed', description: error.message || 'Could not create the order.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create New Repair Order</DialogTitle>
          <DialogDescription>Manually enter details for a new customer order.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-h-[70vh] overflow-y-auto pr-4">
            
            <FormField
                control={form.control}
                name="userId"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Customer</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger><SelectValue placeholder="Select a customer" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {customers.map(customer => (
                                <SelectItem key={customer.uid} value={customer.uid}>
                                    {customer.displayName || customer.name} ({customer.email})
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
            />

            <FormField
                control={form.control}
                name="deviceType"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Device Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger><SelectValue placeholder="Select a device type" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                        <SelectItem value="mobile">Mobile Phone</SelectItem>
                        <SelectItem value="laptop">Laptop</SelectItem>
                        <SelectItem value="tablet">Tablet</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
            />

            <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="deviceBrand" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Device Brand</FormLabel>
                        <FormControl><Input placeholder="e.g., Apple" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
                 <FormField control={form.control} name="deviceModel" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Device Model</FormLabel>
                        <FormControl><Input placeholder="e.g., iPhone 15 Pro" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
            </div>

            <FormField control={form.control} name="issueDescription" render={({ field }) => (
                <FormItem>
                    <FormLabel>Issue Description</FormLabel>
                    <FormControl><Textarea placeholder="Describe the problem..." {...field} /></FormControl>
                    <FormMessage />
                </FormItem>
            )}/>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                <Button type="submit" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Create Order
                </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

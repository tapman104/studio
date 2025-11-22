
'use client';
import { useState, useEffect, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { updateRepairOrder } from '@/lib/firebase/firestore.client';
import { RepairOrder, Service, User, RepairStatus, PaymentStatus, PaymentMode } from '@/types';
import { Loader2 } from 'lucide-react';
import { useUsers } from '@/hooks/use-users';

type EditOrderDialogProps = {
  order: RepairOrder;
  services: Service[];
  user: User;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: (order: RepairOrder) => void;
};

const repairStatuses: RepairStatus[] = ['pending', 'accepted', 'scheduled', 'in_progress', 'ready', 'completed', 'cancelled', 'no_show'];
const paymentStatuses: PaymentStatus[] = ['unpaid', 'partial', 'paid'];
const paymentModes: PaymentMode[] = ['cash', 'upi', 'card', 'online_gateway', 'credit'];


const formSchema = z.object({
  deviceBrand: z.string().min(1, 'Device brand is required'),
  deviceModel: z.string().min(1, 'Device model is required'),
  actualIssue: z.string().optional(),
  serviceName: z.string().optional(),
  finalAmount: z.coerce.number().optional(),
  status: z.enum(repairStatuses),
  paymentStatus: z.enum(paymentStatuses),
  paymentMode: z.enum(paymentModes).optional(),
  assignedStaffId: z.string().optional(),
});

export function EditOrderDialog({ order, services, user, open, onOpenChange, onUpdate }: EditOrderDialogProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const { users: staffMembers, loading: staffLoading } = useUsers();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      deviceBrand: order.deviceBrand,
      deviceModel: order.deviceModel,
      actualIssue: order.actualIssue || '',
      serviceName: order.serviceName || '',
      finalAmount: order.finalAmount || 0,
      status: order.status,
      paymentStatus: order.paymentStatus,
      paymentMode: order.paymentMode || undefined,
      assignedStaffId: order.assignedStaffId || '',
    },
  });

  const selectedServiceName = useWatch({ control: form.control, name: 'serviceName'});

  useEffect(() => {
    if (selectedServiceName) {
        const selectedService = services.find(s => s.name === selectedServiceName);
        if (selectedService) {
            form.setValue('finalAmount', selectedService.price);
        }
    }
  }, [selectedServiceName, services, form]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);
    try {
      const assignedStaff = staffMembers.find(s => s.uid === values.assignedStaffId);
      const updateData: Partial<RepairOrder> = {
        ...values,
        assignedStaffName: assignedStaff?.displayName || '',
      };
      
      await updateRepairOrder(order.id, updateData);
      
      onUpdate({ ...order, ...updateData });
      toast({ title: 'Order Updated', description: 'The repair order details have been saved.' });
      onOpenChange(false);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Update Failed', description: error.message || 'Could not save changes.' });
    } finally {
      setIsLoading(false);
    }
  };
  
  const staffList = useMemo(() => staffMembers.filter(u => u.role === 'staff' || u.role === 'admin'), [staffMembers]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Repair Order #{order.id.substring(0, 6)}</DialogTitle>
          <DialogDescription>Update details, status, and pricing for this order.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-h-[70vh] overflow-y-auto pr-4">
            <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="deviceBrand" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Device Brand</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
                 <FormField control={form.control} name="deviceModel" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Device Model</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
            </div>
             <FormField control={form.control} name="actualIssue" render={({ field }) => (
                <FormItem>
                    <FormLabel>Actual Issue (Post-inspection)</FormLabel>
                    <FormControl><Textarea placeholder="e.g., Cracked OLED panel, needs replacement" {...field} /></FormControl>
                    <FormMessage />
                </FormItem>
            )}/>
            <FormField control={form.control} name="serviceName" render={({ field }) => (
                <FormItem>
                    <FormLabel>Final Service</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select final service" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {services.map(s => <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                </FormItem>
            )}/>
             <FormField control={form.control} name="finalAmount" render={({ field }) => (
                <FormItem>
                    <FormLabel>Final Amount</FormLabel>
                    <FormControl><Input type="number" {...field} /></FormControl>
                    <FormMessage />
                </FormItem>
            )}/>
             <FormField
                control={form.control}
                name="assignedStaffId"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Assigned To</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger disabled={staffLoading}><SelectValue placeholder="Assign a staff member" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {staffList.map(staff => (
                                <SelectItem key={staff.uid} value={staff.uid}>
                                    {staff.displayName}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
            />
            <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="status" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Order Status</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Set status" /></SelectTrigger></FormControl>
                            <SelectContent>
                                {repairStatuses.map(s => <SelectItem key={s} value={s} className="capitalize">{s.replace(/_/g, ' ')}</SelectItem>)}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                )}/>
                 <FormField control={form.control} name="paymentStatus" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Payment Status</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Set payment status" /></SelectTrigger></FormControl>
                            <SelectContent>
                                {paymentStatuses.map(s => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                )}/>
            </div>
             <FormField control={form.control} name="paymentMode" render={({ field }) => (
                <FormItem>
                    <FormLabel>Payment Mode</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select payment mode" /></SelectTrigger></FormControl>
                        <SelectContent>
                            {paymentModes.map(s => <SelectItem key={s} value={s} className="capitalize">{s.replace(/_/g, ' ')}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                </FormItem>
            )}/>
            <DialogFooter>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                <Button type="submit" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Changes
                </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

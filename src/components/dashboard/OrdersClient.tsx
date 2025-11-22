'use client';

import { useState } from 'react';
import type { RepairOrder } from '@/types';
import { format } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "@/components/ui/select"
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { updateDoc, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { useToast } from '@/hooks/use-toast';

type OrdersClientProps = {
  initialOrders: RepairOrder[];
  userRole: 'admin' | 'staff' | 'customer';
};

export default function OrdersClient({ initialOrders, userRole }: OrdersClientProps) {
  const [orders, setOrders] = useState(initialOrders);
  const { toast } = useToast();

  const handleStatusChange = async (orderId: string, newStatus: RepairOrder['status']) => {
    const originalOrders = [...orders];
    const orderToUpdate = originalOrders.find(o => o.id === orderId);
    if (!orderToUpdate) return;

    const updatedOrders = orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o);
    setOrders(updatedOrders);

    try {
        const orderDoc = doc(db, 'repairOrders', orderId);
        await updateDoc(orderDoc, { status: newStatus });
        toast({ title: "Status Updated", description: `Order status changed to ${newStatus}.` });
    } catch (error) {
        setOrders(originalOrders);
        toast({ variant: 'destructive', title: "Update Failed", description: "Could not update the order status." });
    }
  };

  const getStatusVariant = (status: RepairOrder['status']) => {
    switch (status) {
      case 'completed': return 'default';
      case 'in_progress':
      case 'scheduled':
      case 'accepted':
         return 'secondary';
      case 'cancelled':
      case 'no_show':
        return 'destructive';
      case 'pending': return 'outline';
      default: return 'outline';
    }
  };

  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              {userRole !== 'customer' && <TableHead>Customer</TableHead>}
              <TableHead>Device</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              {userRole !== 'customer' && <TableHead>Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id}>
                {userRole !== 'customer' && <TableCell>{order.userName}</TableCell>}
                <TableCell className="font-medium">{order.deviceBrand} {order.deviceModel}</TableCell>
                <TableCell>
                  <Badge variant={getStatusVariant(order.status)} className="capitalize">{order.status.replace(/_/g, ' ')}</Badge>
                </TableCell>
                <TableCell>{format(order.createdAt.toDate(), 'PP')}</TableCell>
                {userRole !== 'customer' && (
                  <TableCell>
                    <Select onValueChange={(value: RepairOrder['status']) => handleStatusChange(order.id, value)} defaultValue={order.status}>
                      <SelectTrigger className="h-8 w-[140px]">
                        <SelectValue placeholder="Change status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="accepted">Accepted</SelectItem>
                        <SelectItem value="scheduled">Scheduled</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="ready">Ready</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                        <SelectItem value="no_show">No Show</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
      {orders.length === 0 && (
          <div className="text-center p-8 text-muted-foreground">
              No orders found.
          </div>
      )}
    </Card>
  );
}

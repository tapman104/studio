'use client';

import { useState } from 'react';
import type { Order } from '@/types';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "@/components/ui/select"
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { MoreHorizontal } from 'lucide-react';
import { updateOrderStatus } from '@/lib/firebase/firestore.client';
import { useToast } from '@/hooks/use-toast';

type OrdersClientProps = {
  initialOrders: Order[];
  userRole: 'admin' | 'staff' | 'customer';
};

export default function OrdersClient({ initialOrders, userRole }: OrdersClientProps) {
  const [orders, setOrders] = useState(initialOrders);
  const { toast } = useToast();

  const handleStatusChange = (orderId: string, newStatus: Order['status']) => {
    const originalOrders = [...orders];
    const orderToUpdate = originalOrders.find(o => o.id === orderId);
    if (!orderToUpdate) return;
    
    const oldStatus = orderToUpdate.status;

    const updatedOrders = orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o);
    setOrders(updatedOrders);

    try {
        updateOrderStatus(orderId, newStatus, oldStatus);
        toast({ title: "Status Updated", description: `Order status changed to ${newStatus}.` });
    } catch (error) {
        setOrders(originalOrders);
        toast({ variant: 'destructive', title: "Update Failed", description: "Could not update the order status." });
    }
  };

  const getStatusVariant = (status: Order['status']) => {
    switch (status) {
      case 'Completed': return 'default';
      case 'In Progress': return 'secondary';
      case 'Cancelled': return 'destructive';
      case 'Pending': return 'outline';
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
              <TableHead>Service</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              {userRole !== 'customer' && <TableHead><span className="sr-only">Actions</span></TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id}>
                {userRole !== 'customer' && <TableCell>{order.customerName}</TableCell>}
                <TableCell className="font-medium">{order.serviceName || order.serviceId}</TableCell>
                <TableCell>
                  <Badge variant={getStatusVariant(order.status)}>{order.status}</Badge>
                </TableCell>
                <TableCell>{format(new Date(order.createdAt), 'PP')}</TableCell>
                {userRole !== 'customer' && (
                  <TableCell>
                    <Select onValueChange={(value: Order['status']) => handleStatusChange(order.id, value)} defaultValue={order.status}>
                      <SelectTrigger className="h-8 w-[140px]">
                        <SelectValue placeholder="Change status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pending">Pending</SelectItem>
                        <SelectItem value="In Progress">In Progress</SelectItem>
                        <SelectItem value="Completed">Completed</SelectItem>
                        <SelectItem value="Cancelled">Cancelled</SelectItem>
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

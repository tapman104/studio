
'use client';

import { useState } from 'react';
import type { RepairOrder, Service } from '@/types';
import { format } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Edit } from 'lucide-react';
import { EditOrderDialog } from './EditOrderDialog';
import { useAuth } from '@/hooks/use-auth';
import { getServices } from '@/lib/firebase/firestore.client';
import { normalizeToJSDate } from '@/lib/utils';

type OrdersClientProps = {
  initialOrders: RepairOrder[];
  userRole: 'admin' | 'staff' | 'customer';
};

export default function OrdersClient({ initialOrders, userRole }: OrdersClientProps) {
  const [orders, setOrders] = useState(initialOrders);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<RepairOrder | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const { user } = useAuth();

  const handleEditClick = async (order: RepairOrder) => {
    // Lazy load services only when needed
    if(services.length === 0) {
        const fetchedServices = await getServices();
        setServices(fetchedServices);
    }
    setSelectedOrder(order);
    setIsEditDialogOpen(true);
  };

  const handleUpdate = (updatedOrder: RepairOrder) => {
    setOrders(prevOrders => prevOrders.map(o => o.id === updatedOrder.id ? updatedOrder : o));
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
    <>
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              {userRole !== 'customer' && <TableHead>Customer</TableHead>}
              <TableHead>Device</TableHead>
              <TableHead className="hidden md:table-cell">Issue</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden md:table-cell">Created</TableHead>
              {userRole !== 'customer' && <TableHead className="text-right">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.length > 0 ? orders.map((order) => {
              const createdAtDate = normalizeToJSDate(order.createdAt);
              return (
              <TableRow key={order.id}>
                {userRole !== 'customer' && <TableCell>{order.userName}</TableCell>}
                <TableCell className="font-medium">{order.deviceBrand} {order.deviceModel}</TableCell>
                <TableCell className="hidden md:table-cell max-w-xs truncate">{order.issueDescription}</TableCell>
                <TableCell>
                  <Badge variant={getStatusVariant(order.status)} className="capitalize">{order.status.replace(/_/g, ' ')}</Badge>
                </TableCell>
                <TableCell className="hidden md:table-cell">{createdAtDate ? format(createdAtDate, 'PP') : 'N/A'}</TableCell>
                {userRole !== 'customer' && (
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => handleEditClick(order)}>
                        <Edit className="h-4 w-4" />
                        <span className="sr-only">Edit Order</span>
                    </Button>
                  </TableCell>
                )}
              </TableRow>
            )}) : (
                <TableRow>
                    <TableCell colSpan={userRole !== 'customer' ? 6 : 4} className="h-24 text-center">
                        No orders found.
                    </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
    {selectedOrder && user && (
        <EditOrderDialog
            order={selectedOrder}
            services={services}
            user={user}
            open={isEditDialogOpen}
            onOpenChange={setIsEditDialogOpen}
            onUpdate={handleUpdate}
        />
    )}
    </>
  );
}

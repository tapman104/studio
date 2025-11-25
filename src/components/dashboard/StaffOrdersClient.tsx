
'use client';

import { useState } from 'react';
import type { RepairOrder, Service, User } from '@/types';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import OrdersClient from './OrdersClient';
import { CreateOrderDialog } from './CreateOrderDialog';

type StaffOrdersClientProps = {
  initialOrders: RepairOrder[];
  customers: User[];
};

export default function StaffOrdersClient({ initialOrders, customers }: StaffOrdersClientProps) {
  const [orders, setOrders] = useState(initialOrders);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const handleOrderCreated = (newOrder: RepairOrder) => {
    setOrders(prev => [newOrder, ...prev]);
  };

  return (
    <>
      <div className="flex justify-end">
        <Button onClick={() => setIsCreateDialogOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          New Order
        </Button>
      </div>

      <OrdersClient initialOrders={orders} userRole="staff" />
      
      <CreateOrderDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        customers={customers}
        onOrderCreated={handleOrderCreated}
      />
    </>
  );
}

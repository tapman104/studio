
import OrdersClient from '@/components/dashboard/OrdersClient';
import UsersClient from '@/components/dashboard/UsersClient';
import { getOrders } from '@/lib/firebase/firestore.server';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default async function StaffDashboardPage() {
  const initialOrders = await getOrders();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-headline">Staff Dashboard</h1>
        <p className="text-muted-foreground">Manage orders and view all users.</p>
      </div>
      <Tabs defaultValue="orders">
        <TabsList>
          <TabsTrigger value="orders">Manage Orders</TabsTrigger>
          <TabsTrigger value="users">All Users</TabsTrigger>
        </TabsList>
        <TabsContent value="orders">
            <OrdersClient initialOrders={initialOrders} userRole="staff" />
        </TabsContent>
        <TabsContent value="users">
            <UsersClient />
        </TabsContent>
      </Tabs>
    </div>
  );
}

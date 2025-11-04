
import OrdersClient from '@/components/dashboard/OrdersClient';
import { getCustomerOrders } from '@/lib/firebase/firestore.server';
import { auth } from '@/lib/firebase/server-config';
import { redirect } from 'next/navigation';

export default async function CustomerOrdersPage() {
  // This is a server component, but we need the user's ID.
  // In a real app, you might get this from a server-side auth helper.
  // For now, we'll assume a hardcoded ID for demonstration if auth isn't available.
  // A more robust solution involves a proper server-side session management.
  // Note: Accessing auth directly like this is NOT standard practice and is a workaround
  // for this specific project setup.
  
  // This is a placeholder for getting the current user on the server.
  // In a real app, you would have a more robust way to get the session.
  const userId = auth?.currentUser?.uid || 'NO_USER_ID';

  if (userId === 'NO_USER_ID') {
    // Redirect to login if no user is found.
    // This is a simplified check.
    redirect('/login');
  }

  const initialOrders = await getCustomerOrders(userId);

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight font-headline">My Orders</h1>
      <p className="text-muted-foreground mb-6">View the status of all your repair orders.</p>
      <OrdersClient initialOrders={initialOrders} userRole="customer" />
    </div>
  );
}

import NewOrderForm from '@/components/dashboard/NewOrderForm';
import { getServices } from '@/lib/firebase/firestore.server';

export default async function NewOrderPage() {
  const services = await getServices();

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight font-headline">Request a New Repair</h1>
      <p className="text-muted-foreground mb-6">Choose a repair service from the list below to create a new order.</p>
      <NewOrderForm services={services} />
    </div>
  );
}

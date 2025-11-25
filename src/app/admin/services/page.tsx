
import ServicesClient from '@/components/dashboard/ServicesClient';
import { getServices } from '@/lib/firebase/firestore.server';
import type { Service } from '@/types';

export const revalidate = 0;

export default async function ServicesPage() {
    const initialServices: Service[] = await getServices();

    return (
        <div>
            <h1 className="text-3xl font-bold tracking-tight font-headline">Manage Services</h1>
            <p className="text-muted-foreground mb-6">Add, edit, or remove services offered by MobileFix.</p>
            <ServicesClient initialServices={initialServices} />
        </div>
    );
}

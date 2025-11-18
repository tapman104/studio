
import { getLedgerEntries } from '@/lib/firebase/firestore.server';
import LedgerClient from '@/components/dashboard/LedgerClient';

export default async function LedgerPage() {
    const entries = await getLedgerEntries();
    
    return (
        <LedgerClient initialEntries={entries} />
    )
}

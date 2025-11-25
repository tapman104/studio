
import SettingsClient from '@/components/dashboard/SettingsClient';
import { getSiteContentConfig } from '@/lib/firebase/firestore.server';
import type { SiteConfig } from '@/types';

export const revalidate = 0;

export default async function AdminSettingsPage() {
    const initialContent: SiteConfig = await getSiteContentConfig();

    return (
        <div>
            <h1 className="text-3xl font-bold tracking-tight font-headline">Site Configuration</h1>
            <p className="text-muted-foreground mb-6">Manage your website's general settings, content, and contact information.</p>
            <SettingsClient
                initialContent={initialContent}
            />
        </div>
    );
}

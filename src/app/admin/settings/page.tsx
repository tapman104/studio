
import SettingsClient from '@/components/dashboard/SettingsClient';
import { getSiteConfig } from '@/lib/firebase/firestore.server';
import { SiteConfig } from '@/lib/site-config';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  // Fetch config on the server to guarantee it's the latest version.
  const config: SiteConfig = await getSiteConfig();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-headline">Site Configuration</h1>
        <p className="text-muted-foreground">Manage your website's general settings, content, and contact information.</p>
      </div>
      <SettingsClient initialConfig={config} />
    </div>
  );
}

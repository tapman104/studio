
import SettingsClient from '@/components/dashboard/SettingsClient';
import { SiteConfig, siteConfig as defaultConfig } from '@/lib/site-config';
import { db as adminDb } from '@/lib/firebase/server-config';

// Force dynamic rendering to ensure the latest config is always fetched from the server.
export const dynamic = 'force-dynamic';

// Co-locating the data fetching logic with the component that uses it.
const getSiteConfig = async (): Promise<SiteConfig> => {
    if (!adminDb) {
        console.warn('Firestore admin not available, returning default config.');
        return defaultConfig;
      }
    const configDocRef = adminDb.collection('config').doc('site');
    const configDoc = await configDocRef.get();

    if (!configDoc.exists) {
      console.warn("Site config document not found. Returning default config. Please seed the database by visiting /seed-db");
      return defaultConfig;
    }
    
    const fetchedConfig = configDoc.data() as SiteConfig;
    
    // A simple merge to ensure all top-level keys from default are present.
    // This is less robust than deepmerge but avoids the complex dependency.
    return { ...defaultConfig, ...fetchedConfig };
};


export default async function AdminSettingsPage() {
  // Fetch config on the server to guarantee it's the latest version before rendering the client.
  const config: SiteConfig = await getSiteConfig();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-headline">Site Configuration</h1>
        <p className="text-muted-foreground">Manage your website's general settings, content, and contact information.</p>
      </div>
      {/* Pass the server-fetched config as a prop. The client will not fetch its own data. */}
      <SettingsClient initialConfig={config} />
    </div>
  );
}

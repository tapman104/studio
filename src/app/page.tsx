
import HomePage from '@/components/landing/HomePage';
import { getSiteConfig } from '@/lib/firebase/firestore.server';
import { SiteConfig } from '@/lib/site-config';

// Force dynamic rendering to ensure the latest config is always fetched from the server.
export const dynamic = 'force-dynamic';

export default async function Home() {
  const config: SiteConfig = await getSiteConfig();
  return <HomePage config={config} />;
}

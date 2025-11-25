
import HomePageClient from '@/components/landing/HomePage';
import { getSiteContentConfig } from '@/lib/firebase/firestore.server';
import type { SiteConfig } from '@/types';

export const revalidate = 3600; // Revalidate every hour

export default async function Home() {
  const initialContent: SiteConfig = await getSiteContentConfig();
  return <HomePageClient initialContent={initialContent} />;
}

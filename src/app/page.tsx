
import HomePage from '@/components/landing/HomePage';
import { getSiteConfig } from '@/lib/firebase/firestore.server';

export default async function Home() {
  const config = await getSiteConfig();
  return <HomePage config={config} />;
}

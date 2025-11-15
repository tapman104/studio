
import { getSiteConfig } from "@/lib/firebase/firestore.server";
import { SiteConfig } from "@/lib/site-config";
import { AuthProvider } from "@/hooks/use-auth";
import LegalPageClient from "@/components/legal/LegalPageClient";

// Force dynamic rendering to ensure the latest config is always fetched from the server.
export const dynamic = 'force-dynamic';

export default async function LegalPage() {
  const config: SiteConfig = await getSiteConfig();

  return (
    <AuthProvider>
        <LegalPageClient config={config} />
    </AuthProvider>
  )
}

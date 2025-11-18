
import { AuthProvider } from "@/hooks/use-auth";
import LegalPageClient from "@/components/legal/LegalPageClient";
import { getSiteContentConfig } from "@/lib/firebase/firestore.server";

export default async function LegalPage() {
  const initialContent = await getSiteContentConfig();
  
  return (
    <AuthProvider>
        <LegalPageClient initialContent={initialContent} />
    </AuthProvider>
  )
}

    
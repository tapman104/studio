
import { AuthProvider } from "@/hooks/use-auth";
import LegalPageClient from "@/components/legal/LegalPageClient";
import { getSiteLegalConfig } from "@/lib/firebase/firestore.server";

export default async function LegalPage() {
  const initialLegalContent = await getSiteLegalConfig();
  
  return (
    <AuthProvider>
        <LegalPageClient initialContent={initialLegalContent} />
    </AuthProvider>
  )
}

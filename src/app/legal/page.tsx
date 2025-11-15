
import { AuthProvider } from "@/hooks/use-auth";
import LegalPageClient from "@/components/legal/LegalPageClient";

// Page is now static as content is hardcoded.
export default function LegalPage() {
  return (
    <AuthProvider>
        <LegalPageClient />
    </AuthProvider>
  )
}

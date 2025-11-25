import React from 'react';
import LegalPageClient from "@/components/legal/LegalPageClient";
import { getSiteContentConfig } from "@/lib/firebase/firestore.server";
import { AuthProvider } from "@/hooks/use-auth";
import type { SiteConfig } from '@/types';

export const revalidate = 3600; // Revalidate every hour

export default async function LegalPage() {
  const initialContent: SiteConfig = await getSiteContentConfig();

  return (
    <AuthProvider>
        <LegalPageClient initialContent={initialContent} />
    </AuthProvider>
  )
}

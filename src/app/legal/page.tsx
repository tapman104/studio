'use client';

import React from 'react';
import LegalPageClient from "@/components/legal/LegalPageClient";
import { getSiteContentConfig } from "@/lib/firebase/firestore.client";
import { AuthProvider } from "@/hooks/use-auth";
import type { SiteConfig } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';


function LegalPageSkeleton() {
    return (
        <div className="mx-auto max-w-7xl py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-12">
                    <Skeleton className="h-12 w-1/2 mx-auto" />
                    <Skeleton className="h-6 w-3/4 mx-auto mt-4" />
                </div>
                <Skeleton className="h-96 w-full" />
            </div>
        </div>
    )
}


export default function LegalPage() {
    const [initialContent, setInitialContent] = React.useState<SiteConfig | null>(null);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        getSiteContentConfig().then(content => {
            setInitialContent(content);
            setLoading(false);
        });
    }, []);
  
  if (loading || !initialContent) {
      return (
           <AuthProvider>
                <LegalPageSkeleton />
           </AuthProvider>
      )
  }

  return (
    <AuthProvider>
        <LegalPageClient initialContent={initialContent} />
    </AuthProvider>
  )
}

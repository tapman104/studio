'use client';

import { Loader2 } from 'lucide-react';
import useRedirectByRole from '@/hooks/useRedirectByRole';

export default function Redirector() {
  const { loading } = useRedirectByRole();

  // The hook now handles the redirect. This component just shows a loader while we wait.
  if (loading) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Redirecting...</p>
      </div>
    );
  }
  
  // Render nothing once loading is complete, as the redirect will have happened.
  return null;
}

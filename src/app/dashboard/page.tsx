'use client';

import useRedirectByRole from '@/hooks/useRedirectByRole';
import { Loader2 } from 'lucide-react';

export default function DashboardRedirectPage() {
  useRedirectByRole();

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center bg-background">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
      <p className="mt-4 text-muted-foreground">Loading your dashboard...</p>
    </div>
  );
}

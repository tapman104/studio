'use client';
import { AuthProvider } from '@/hooks/use-auth';
import useRedirectByRole from '@/hooks/useRedirectByRole';
import { Loader2 } from 'lucide-react';
import Redirector from '@/components/auth/Redirector';

function DashboardRedirect() {
  const { loading, role } = useRedirectByRole();

  if (loading) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading your dashboard...</p>
      </div>
    );
  }

  return <Redirector role={role} />;
}


export default function DashboardRedirectPage() {
  return (
    <AuthProvider>
      <DashboardRedirect />
    </AuthProvider>
  )
}

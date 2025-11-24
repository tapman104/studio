
'use client'

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

export default function ProtectedRoute({ children, requiredRole }: { children: React.ReactNode, requiredRole: string | string[] }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    // Wait until the loading is complete.
    if (loading) {
      return;
    }

    // If loading is done and there's no user, redirect to login.
    if (!user) {
      router.replace('/login');
      return;
    }

    // At this point, we have a user and their role is included.
    const userRole = user.role;
    const requiredRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
    
    // An admin has access to all protected routes.
    if (userRole && (requiredRoles.includes(userRole) || userRole === 'admin')) {
      setIsAuthorized(true);
    } else {
      // If the user does not have the required role, redirect them to their own dashboard.
      // This prevents, for example, a customer from accessing /staff.
      router.replace(userRole ? `/${userRole}` : '/login');
    }

  }, [user, loading, router, requiredRole]);

  // Show a loader while we're verifying auth and role.
  if (loading || !isAuthorized) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Verifying access...</p>
      </div>
    );
  }

  return <>{children}</>;
};

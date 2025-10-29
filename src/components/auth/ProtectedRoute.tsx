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
    if (loading) {
      return;
    }

    if (!user) {
      router.replace('/login');
      return;
    }

    const checkRole = async () => {
      // User role is now available directly from the useAuth hook
      const userRole = user.role;
      const requiredRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];

      if (userRole && (requiredRoles.includes(userRole) || userRole === 'admin')) {
        setIsAuthorized(true);
      } else {
        router.replace(userRole ? `/${userRole}` : '/login');
      }
    };

    checkRole();
  }, [user, loading, router, requiredRole]);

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

'use client'

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getUserRole } from '@/lib/firebase/firestore.client';
import { Loader2 } from 'lucide-react';

export default function ProtectedRoute({ children, requiredRole }: { children: React.ReactNode, requiredRole: string }) {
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
      const role = await getUserRole(user.uid);
      if (role === requiredRole) {
        setIsAuthorized(true);
      } else {
        router.replace(role ? `/${role}` : '/login');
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

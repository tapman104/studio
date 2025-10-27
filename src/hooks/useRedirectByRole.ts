'use client';

import { useEffect, useState } from 'react';
import { useAuth } from './use-auth';
import { useRouter } from 'next/navigation';

const useRedirectByRole = () => {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) {
      // Still waiting for Firebase to confirm auth state
      return;
    }

    if (user && user.role) {
      // User is logged in and role is available
      setRole(user.role);
      setLoading(false);
    } else if (!user) {
      // Not logged in, redirect to login from here
      router.replace('/login');
    }
    // if user exists but role is not yet available, the loading state remains true
    // and we wait for the next effect run.
    
  }, [user, authLoading, router]);

  return { loading, role };
};

export default useRedirectByRole;

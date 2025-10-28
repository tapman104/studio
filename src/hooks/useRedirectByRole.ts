'use client';

import { useEffect } from 'react';
import { useAuth } from './use-auth';
import { useRouter } from 'next/navigation';

const useRedirectByRole = () => {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (authLoading) {
      // Still waiting for Firebase to confirm auth state
      return;
    }

    if (user && user.role) {
      // User is logged in and role is available, redirect
      const targetPath = `/${user.role}`;
      router.replace(targetPath);
    } else if (!user) {
      // Not logged in, redirect to login
      router.replace('/login');
    }
    // if user exists but role is not yet available, we wait for the next effect run
    // as the `user` object will update and trigger this effect again.
    
  }, [user, user?.role, authLoading, router]);

  // The loading state is now simply the auth loading state.
  // We show a loader until auth is resolved and the redirect happens.
  return { loading: authLoading || !user?.role };
};

export default useRedirectByRole;

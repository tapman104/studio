'use client';

import { useEffect, useState } from 'react';
import { useAuth } from './use-auth';

const useRedirectByRole = () => {
  const { user, loading: authLoading } = useAuth();
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (user && user.role) {
      setRole(user.role);
      setLoading(false);
    } else if (!user) {
        // Not logged in, redirect to login from the component
        setRole('login');
        setLoading(false);
    }
    
  }, [user, authLoading]);

  return { loading, role };
};

export default useRedirectByRole;

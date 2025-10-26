'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from './use-auth';
import { getUserRole } from '@/lib/firebase/firestore';

const useRedirectByRole = () => {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace('/login');
      return;
    }

    const checkRoleAndRedirect = async () => {
      const role = await getUserRole(user.uid);
      if (role) {
        router.replace(`/${role}`);
      } else {
        // Fallback if role not found, maybe an error or back to login
        router.replace('/login');
      }
    };

    checkRoleAndRedirect();

  }, [user, loading, router]);
};

export default useRedirectByRole;

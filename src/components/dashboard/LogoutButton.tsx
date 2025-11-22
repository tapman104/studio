'use client';

import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase/config';
import { useToast } from '@/hooks/use-toast';
import { LogOut } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { logActivity } from '@/lib/firebase/firestore.client';
import { Button } from '../ui/button';

export function LogoutButton() {
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useAuth();

  const handleLogout = async () => {
    const userEmail = user?.email;
    logActivity({ action: 'user-logout', status: 'success', details: { email: userEmail } });
    try {
      await signOut(auth);
      toast({
        title: 'Logged Out',
        description: 'You have been successfully logged out.',
      });
      router.push('/login');
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Logout Failed',
        description: 'An error occurred while logging out.',
      });
    }
  };

  return (
    <button
        onClick={handleLogout}
        className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary w-full text-left"
      >
        <LogOut className="h-4 w-4" />
        <span>Log out</span>
      </button>
  );
}

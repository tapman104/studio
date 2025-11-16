
'use client';

import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { auth, functions } from '@/lib/firebase/config';
import { useToast } from '@/hooks/use-toast';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { LogOut } from 'lucide-react';
import { httpsCallable } from 'firebase/functions';
import { useAuth } from '@/hooks/use-auth';
import type { LogActivityData } from '@/types';

const logActivity = httpsCallable<LogActivityData>(functions, 'logActivity');

export function LogoutButton() {
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useAuth();

  const handleLogout = async () => {
    const userEmail = user?.email;
    try {
      await signOut(auth);
      await logActivity({ 
        action: 'user-logout',
        status: 'success', 
        details: { email: userEmail }
      });
      toast({
        title: 'Logged Out',
        description: 'You have been successfully logged out.',
      });
      router.push('/login');
    } catch (error: any) {
        await logActivity({ 
          action: 'user-logout',
          status: 'failed', 
          details: { email: userEmail, error: error.message }
        });
      toast({
        variant: 'destructive',
        title: 'Logout Failed',
        description: 'An error occurred while logging out.',
      });
    }
  };

  return (
    <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
      <LogOut className="mr-2 h-4 w-4" />
      <span>Log out</span>
    </DropdownMenuItem>
  );
}

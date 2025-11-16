
'use client';

import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { auth, functions } from '@/lib/firebase/config';
import { useToast } from '@/hooks/use-toast';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { LogOut } from 'lucide-react';
import { httpsCallable } from 'firebase/functions';
import { useAuth } from '@/hooks/use-auth';

const logActivity = httpsCallable(functions, 'logActivity');

export function LogoutButton() {
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useAuth();

  const handleLogout = async () => {
    const userEmail = user?.email;
    try {
      await signOut(auth);
      await logActivity({ 
        actionType: 'LOGOUT', 
        status: 'success', 
        details: `User logged out: ${userEmail}`,
        pageModule: 'DashboardLayout'
      });
      toast({
        title: 'Logged Out',
        description: 'You have been successfully logged out.',
      });
      router.push('/login');
    } catch (error) {
        await logActivity({ 
          actionType: 'LOGOUT', 
          status: 'failed', 
          details: `Logout failed for ${userEmail}: ${error}`,
          pageModule: 'DashboardLayout'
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

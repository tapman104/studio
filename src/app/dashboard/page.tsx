'use client';
import { AuthProvider } from '@/hooks/use-auth';
import Redirector from '@/components/auth/Redirector';


export default function DashboardRedirectPage() {
  return (
    <AuthProvider>
      <Redirector />
    </AuthProvider>
  )
}

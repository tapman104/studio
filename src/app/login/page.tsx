
import { AuthProvider } from '@/hooks/use-auth';
import LoginForm from '@/components/auth/LoginForm';
import { Smartphone } from 'lucide-react';
import Link from 'next/link';

function LoginPageContent() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="flex justify-center items-center mb-8">
            <Link href="/" className="flex items-center gap-2">
                <Smartphone className="h-10 w-10 text-primary" />
                <h1 className="ml-2 text-4xl font-headline font-bold text-primary">GalaxyUnlock</h1>
            </Link>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <AuthProvider>
      <LoginPageContent />
    </AuthProvider>
  )
}

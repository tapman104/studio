
import { AuthProvider } from '@/hooks/use-auth';
import SignupForm from '@/components/auth/SignupForm';
import { Smartphone } from 'lucide-react';
import Link from 'next/link';

function SignupPageContent() {
    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
          <div className="w-full max-w-md">
            <div className="flex justify-center items-center mb-8">
                <Link href="/" className="flex items-center gap-2">
                    <Smartphone className="h-10 w-10 text-primary" />
                    <h1 className="ml-2 text-4xl font-headline font-bold text-primary">GalaxyUnlock</h1>
                </Link>
            </div>
            <SignupForm />
          </div>
        </div>
      );
}

export default function SignupPage() {
  return (
    <AuthProvider>
        <SignupPageContent />
    </AuthProvider>
  );
}

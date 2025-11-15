
import { AuthProvider } from '@/hooks/use-auth';
import SignupForm from '@/components/auth/SignupForm';
import { Smartphone } from 'lucide-react';
import Link from 'next/link';

function SignupPageContent() {
    return (
        <div className="min-h-screen w-full flex flex-col bg-background">
            <header className="py-4 border-b">
                <div className="container mx-auto flex justify-center items-center">
                    <Link href="/" className="flex items-center gap-2 font-semibold font-headline text-2xl">
                        <Smartphone className="h-8 w-8 text-primary" />
                        <span className="">GalaxyUnlock</span>
                    </Link>
                </div>
            </header>
            <div className="flex flex-1 items-center justify-center p-4">
                <div className="w-full max-w-md">
                    <SignupForm />
                </div>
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

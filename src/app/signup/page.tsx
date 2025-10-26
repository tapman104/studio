import SignupForm from '@/components/auth/SignupForm';
import { HeartPulse } from 'lucide-react';

export default function SignupPage() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="flex justify-center items-center mb-8">
            <HeartPulse className="h-10 w-10 text-primary" />
            <h1 className="ml-4 text-4xl font-headline font-bold text-primary">4Ucare</h1>
        </div>
        <SignupForm />
      </div>
    </div>
  );
}

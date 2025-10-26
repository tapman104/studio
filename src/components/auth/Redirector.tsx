'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';

type RedirectorProps = {
  role: string | null;
};

export default function Redirector({ role }: RedirectorProps) {
  const router = useRouter();

  useEffect(() => {
    if (role) {
      router.replace(`/${role}`);
    } else {
      // If for some reason role is null after loading, default to customer or login
      router.replace('/customer'); 
    }
  }, [role, router]);

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center bg-background">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
      <p className="mt-4 text-muted-foreground">Redirecting...</p>
    </div>
  );
}

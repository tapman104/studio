'use client';

import { seedDatabase } from '@/lib/seed-db';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

export default function SeedDbPage() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isSeeded, setIsSeeded] = useState(false);

  const handleSeed = async () => {
    setIsLoading(true);
    const result = await seedDatabase();
    if (result.success) {
      toast({
        title: 'Database Seeded',
        description: result.message,
      });
      setIsSeeded(true);
    } else {
      toast({
        variant: 'destructive',
        title: 'Seeding Failed',
        description: result.message,
      });
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="max-w-md w-full">
        <CardHeader>
          <CardTitle>Database Setup</CardTitle>
          <CardDescription>
            This is a one-time setup step. Click the button below to create the initial site configuration document in your database. This is required for the admin settings page to work correctly.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {!isSeeded ? (
            <Button onClick={handleSeed} disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Seed Site Configuration
            </Button>
          ) : (
            <div className="text-center p-4 bg-green-100 text-green-800 rounded-md">
              <p className="font-semibold">Seeding Complete!</p>
              <p className="text-sm">You can now use the admin settings page.</p>
            </div>
          )}
           <Button variant="outline" asChild>
                <Link href="/admin/settings">Go to Admin Settings</Link>
            </Button>
        </CardContent>
      </Card>
    </div>
  );
}
'use client';
import { Button } from '@/components/ui/button';
import Link from 'next/link';


export default function CustomerDashboardPage() {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-headline">My Dashboard</h1>
          <p className="text-muted-foreground">Welcome to your dashboard.</p>
        </div>
        <Button asChild>
            <Link href="/customer/new-order">Request New Repair</Link>
        </Button>
      </div>
      {/* You can add dashboard widgets or other content here */}
      <div className="text-center p-8 border-2 border-dashed rounded-lg">
        <p className="text-muted-foreground">Your dashboard is currently empty. Check back later for updates!</p>
      </div>
    </div>
  );
}

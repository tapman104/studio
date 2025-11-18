'use client';

import { useAuth } from '@/hooks/use-auth';
import { useSummaries } from '@/hooks/use-finance';
import FinanceDashboard from '@/components/dashboard/finance/FinanceDashboard';
import { Skeleton } from '@/components/ui/skeleton';

function FinanceDashboardSkeleton() {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <div className="col-span-4">
             <Skeleton className="h-[350px]" />
          </div>
          <div className="col-span-3">
             <Skeleton className="h-[350px]" />
          </div>
        </div>
      </div>
    );
  }

export default function FinancePage() {
    const { user } = useAuth();
    const { summaries, loading } = useSummaries(user?.uid);

    if (loading) {
        return <FinanceDashboardSkeleton />;
    }
    
    return (
        <FinanceDashboard summaries={summaries} />
    );
}

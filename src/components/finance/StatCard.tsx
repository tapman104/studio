
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Skeleton } from '../ui/skeleton';

type StatCardProps = {
  label: string;
  value?: number;
  color: 'profit' | 'expense' | 'balance' | 'online' | 'offline' | 'credit';
  className?: string;
  loading?: boolean;
};

const colorClasses = {
  profit: 'text-profit',
  expense: 'text-expense',
  balance: 'text-balance',
  online: 'text-online',
  offline: 'text-offline',
  credit: 'text-credit',
};

export function StatCard({ label, value, color, className, loading }: StatCardProps) {
  if (loading) {
    return <Skeleton className={cn("h-24 w-full", className)} />
  }
  
  return (
    <Card className={cn("bg-card/50 border-border/50", className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className={cn('text-2xl font-bold', colorClasses[color])}>
          {value !== undefined ? `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '₹0.00'}
        </div>
      </CardContent>
    </Card>
  );
}

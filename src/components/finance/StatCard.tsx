
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type StatCardProps = {
  label: string;
  value?: number;
  color: 'profit' | 'expense' | 'balance' | 'online' | 'offline' | 'credit';
  className?: string;
};

const colorClasses = {
  profit: 'text-profit',
  expense: 'text-expense',
  balance: 'text-balance',
  online: 'text-online',
  offline: 'text-offline',
  credit: 'text-credit',
};

export function StatCard({ label, value, color, className }: StatCardProps) {
  return (
    <Card className={cn("shadow-md", className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className={cn('text-2xl font-bold', colorClasses[color])}>
          {value !== undefined ? `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '₹0.00'}
        </div>
      </CardContent>
    </Card>
  );
}

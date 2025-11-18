'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { ArrowDown, ArrowUp, Banknote, DollarSign } from 'lucide-react';

const statCardVariants = cva(
    "border-l-4",
    {
      variants: {
        variant: {
          default: "border-primary",
          positive: "border-positive",
          negative: "border-negative",
          balance: "border-balance",
        },
      },
      defaultVariants: {
        variant: "default",
      },
    }
  )

  const statIconVariants = cva(
    "h-6 w-6 text-muted-foreground",
    {
        variants: {
            variant: {
                default: "",
                positive: "text-positive",
                negative: "text-negative",
                balance: "text-balance",
            }
        },
        defaultVariants: {
            variant: "default"
        }
    }
  )

type StatCardProps = {
    title: string;
    value: number;
    description?: string;
} & VariantProps<typeof statCardVariants>;


const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
};


export default function StatCard({ title, value, description, variant }: StatCardProps) {
    
    const Icon = () => {
        switch(variant) {
            case 'positive': return <ArrowUp className={cn(statIconVariants({variant}))} />;
            case 'negative': return <ArrowDown className={cn(statIconVariants({variant}))} />;
            case 'balance': return <Banknote className={cn(statIconVariants({variant}))} />;
            default: return <DollarSign className={cn(statIconVariants({variant}))} />;
        }
    }

    return (
        <Card className={cn(statCardVariants({variant}))}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(value)}</div>
                {description && <p className="text-xs text-muted-foreground">{description}</p>}
            </CardContent>
        </Card>
    );
}

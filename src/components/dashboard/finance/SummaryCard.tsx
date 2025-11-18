'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import SummaryField from './SummaryField';

const cardVariants = cva(
    'rounded-xl border p-4 shadow-lg transition-all duration-300 hover:shadow-2xl',
    {
        variants: {
            variant: {
                positive: 'border-green-500/30 bg-[#111827] hover:border-green-500/60',
                negative: 'border-red-500/30 bg-[#111827] hover:border-red-500/60',
                balance: 'border-indigo-500/30 bg-[#111827] hover:border-indigo-500/60',
            }
        },
        defaultVariants: {
            variant: 'balance',
        },
    }
);

const iconVariants = cva('h-5 w-5', {
    variants: {
        variant: {
            positive: 'text-green-400',
            negative: 'text-red-400',
            balance: 'text-indigo-400',
        }
    },
    defaultVariants: {
        variant: 'balance',
    }
});

type SummaryCardProps = {
    title: string;
    amount: number;
} & VariantProps<typeof cardVariants>;

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
};

export default function SummaryCard({ title, amount, variant }: SummaryCardProps) {
    
    const Icon = () => {
        switch(variant) {
            case 'positive': return <TrendingUp className={cn(iconVariants({ variant }))} />;
            case 'negative': return <TrendingDown className={cn(iconVariants({ variant }))} />;
            default: return <Wallet className={cn(iconVariants({ variant }))} />;
        }
    };

    return (
        <div className={cn(cardVariants({ variant }))}>
            <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-medium text-white/70">{title}</p>
                <Icon />
            </div>
            <p className="text-2xl font-bold text-white tracking-tight">{formatCurrency(amount)}</p>
        </div>
    );
}

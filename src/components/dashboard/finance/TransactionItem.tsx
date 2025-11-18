'use client';

import type { LedgerEntry } from '@/types';
import { format, formatDistanceToNow } from 'date-fns';

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
};

export default function TransactionItem({ entry }: { entry: LedgerEntry }) {

    const isIncome = entry.simpleEntryType === 'income';

    return (
        <div className="rounded-xl border border-white/10 bg-[#0D1117]/60 backdrop-blur p-4 shadow-md">
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-x-4 gap-y-2 items-center">
                
                {/* Description - takes more space */}
                <div className="col-span-2 sm:col-span-3">
                    <p className="font-semibold text-white truncate">{entry.narration}</p>
                    <p className="text-xs text-white/50">{format(new Date(entry.date), 'MMM d, yyyy')}</p>
                </div>
                
                {/* Type */}
                <div className="text-left sm:text-center">
                     <span className={`inline-block px-2.5 py-1 text-xs font-medium rounded-full capitalize ${
                        isIncome
                        ? 'bg-green-500/10 text-green-400'
                        : 'bg-red-500/10 text-red-400'
                    }`}>
                        {entry.simpleEntryType}
                    </span>
                </div>

                {/* Amount */}
                <div className="text-left sm:text-right">
                    <p className={`font-mono font-semibold text-lg ${isIncome ? 'text-green-400' : 'text-red-400'}`}>
                        {isIncome ? '+' : '-'} {formatCurrency(Math.abs(entry.amount))}
                    </p>
                </div>
                
                {/* Updated At - aligned right */}
                <div className="col-span-2 sm:col-span-1 text-right">
                    <p className="text-xs text-white/50">
                        {formatDistanceToNow(entry.updatedAt.toDate(), { addSuffix: true })}
                    </p>
                </div>
            </div>
        </div>
    );
}

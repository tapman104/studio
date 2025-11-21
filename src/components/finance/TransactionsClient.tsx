
'use client';

import { useTransactions } from '@/hooks/use-finance';
import type { Transaction, LedgerEntry } from '@/types';
import { format, formatDistanceToNow } from 'date-fns';
import { Card, CardContent } from '../ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { AlertTriangle, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import { Skeleton } from '../ui/skeleton';

const OperationBadge = ({ operation }: { operation: Transaction['operation'] }) => {
    const variants = {
        CREATE: 'default',
        UPDATE: 'secondary',
        DELETE: 'destructive',
    } as const;

    return <Badge variant={variants[operation]}>{operation}</Badge>;
}

const TransactionRow = ({ tx }: { tx: Transaction }) => {
    const entry = (tx.operation === 'UPDATE' ? tx.data.after : tx.data) as LedgerEntry;
    
    return (
        <TableRow>
            <TableCell>
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger>
                            <span className="text-muted-foreground">{formatDistanceToNow(tx.timestamp.toDate(), { addSuffix: true })}</span>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>{format(tx.timestamp.toDate(), 'PPpp')}</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            </TableCell>
             <TableCell>
                <OperationBadge operation={tx.operation} />
            </TableCell>
            <TableCell>
                <span className={`font-medium ${entry.type === 'profit' ? 'text-profit' : 'text-expense'}`}>
                   {entry.type === 'profit' ? <ChevronUp className="inline h-4 w-4" /> : <ChevronDown className="inline h-4 w-4" />}
                   ₹{entry.amount.toFixed(2)}
                </span>
            </TableCell>
            <TableCell>{entry.category}</TableCell>
            <TableCell>{entry.note}</TableCell>
            <TableCell>
                <Badge variant="outline">{entry.paymentMethod.replace(/-/g, ' ')}</Badge>
            </TableCell>
        </TableRow>
    )
};


const TransactionTableSkeleton = () => (
    <Card>
        <CardContent className="p-0">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Timestamp</TableHead>
                        <TableHead>Operation</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Narration</TableHead>
                        <TableHead>Payment Method</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {[...Array(10)].map((_, i) => (
                        <TableRow key={i}>
                            <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                            <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                            <TableCell><Skeleton className="h-6 w-24 rounded-full" /></TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </CardContent>
    </Card>
)

export default function TransactionsClient({ staffId }: { staffId: string }) {
    const { transactions, loading, loadingMore, hasMore, error, fetchMoreTransactions } = useTransactions(staffId);

    if (loading) {
        return <TransactionTableSkeleton />;
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center py-12 bg-card rounded-lg">
                <AlertTriangle className="w-12 h-12 text-destructive" />
                <h3 className="mt-4 text-xl font-semibold">An Error Occurred</h3>
                <p className="mt-2 text-muted-foreground">{error.message}</p>
            </div>
        );
    }
    
    return (
        <div className="space-y-4">
             <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Timestamp</TableHead>
                                <TableHead>Operation</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>Narration</TableHead>
                                <TableHead>Payment Method</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                             {transactions.length > 0 ? (
                                transactions.map(tx => <TransactionRow key={tx.id} tx={tx} />)
                             ) : (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center">
                                        No transactions recorded yet.
                                    </TableCell>
                                </TableRow>
                             )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
            {hasMore && (
                <div className="flex justify-center">
                    <Button onClick={fetchMoreTransactions} disabled={loadingMore} variant="outline">
                        {loadingMore && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Load More
                    </Button>
                </div>
            )}
        </div>
    );
}

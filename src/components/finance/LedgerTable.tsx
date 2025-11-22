'use client';
import React, { useState, useMemo, useCallback } from 'react';
import { format } from 'date-fns';
import { LedgerEntry } from '@/types';
import { useLedgerActions } from '@/hooks/use-finance';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { MoreHorizontal, Trash2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LedgerEntryDialog } from './LedgerEntryDialog';
import { Skeleton } from '../ui/skeleton';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
  } from '@/components/ui/alert-dialog';

type LedgerTableProps = {
  entries: LedgerEntry[];
  staffId: string;
  isDayClosed: boolean;
};

export function LedgerTableSkeleton() {
    return (
        <div className="p-4 bg-card rounded-xl shadow-md">
            <h3 className="text-lg font-semibold mb-4"><Skeleton className="h-6 w-48" /></h3>
            <div className="overflow-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[100px]">Time</TableHead>
                            <TableHead className="w-[150px]">Category</TableHead>
                            <TableHead>Narration</TableHead>
                            <TableHead className="w-[150px]">Payment</TableHead>
                            <TableHead className="text-right w-[120px]">Amount</TableHead>
                            <TableHead className="w-[50px]"><span className="sr-only">Actions</span></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {[...Array(5)].map((_, i) => (
                            <TableRow key={i}>
                                <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                                <TableCell><Skeleton className="h-6 w-24 rounded-full" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                                <TableCell><Skeleton className="h-6 w-28 rounded-full" /></TableCell>
                                <TableCell className="text-right"><Skeleton className="h-5 w-20 ml-auto" /></TableCell>
                                <TableCell className="text-right"><Skeleton className="h-8 w-8 rounded-md" /></TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}

const LedgerRow = React.memo(({ entry, isDayClosed, onRemoveEntry, onEditEntry }: { entry: LedgerEntry; isDayClosed: boolean; onRemoveEntry: (id: string) => void; onEditEntry: (entry: LedgerEntry) => void; }) => {
    return (
        <TableRow>
            <TableCell className="text-xs text-muted-foreground">
                {format(entry.date.toDate(), 'p')}
            </TableCell>
            <TableCell>
                <Badge variant="outline">{entry.category}</Badge>
            </TableCell>
            <TableCell>{entry.note}</TableCell>
            <TableCell>
                <Badge variant={entry.paymentType === 'online' ? 'secondary' : 'default'} className="capitalize">
                {entry.paymentMethod.replace(/-/g, ' ')}
                </Badge>
            </TableCell>
            <TableCell
                className={`text-right font-medium ${
                entry.type === 'profit' ? 'text-profit' : 'text-expense'
                }`}
            >
                {entry.type === 'profit' ? '+' : '-'} ₹{entry.amount.toFixed(2)}
            </TableCell>
            <TableCell className="text-right">
                {!isDayClosed && (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onEditEntry(entry)}>
                            Edit
                        </DropdownMenuItem>
                        <AlertDialogTrigger asChild>
                            <DropdownMenuItem className="text-destructive">
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                            </DropdownMenuItem>
                        </AlertDialogTrigger>
                    </DropdownMenuContent>
                     <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete this ledger entry.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => onRemoveEntry(entry.id)}>
                                Continue
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </DropdownMenu>
                )}
            </TableCell>
        </TableRow>
    );
});
LedgerRow.displayName = 'LedgerRow';

export function LedgerTable({ entries, staffId, isDayClosed }: LedgerTableProps) {
  const [selectedEntry, setSelectedEntry] = useState<LedgerEntry | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { removeEntry } = useLedgerActions(staffId);

  const handleEditEntry = useCallback((entry: LedgerEntry) => {
    setSelectedEntry(entry);
    setIsDialogOpen(true);
  }, []);

  const handleDialogChange = useCallback((open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
      setSelectedEntry(null);
    }
  }, []);

  const memoizedEntries = useMemo(() => entries, [entries]);

  const handleRemoveEntry = useCallback((id: string) => {
    removeEntry(id);
  }, [removeEntry]);

  return (
    <>
      <AlertDialog>
        <div className="p-4 bg-card rounded-xl shadow-md">
            <h3 className="text-lg font-semibold mb-4">Today's Transactions</h3>
            <div className="overflow-auto">
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead className="w-[100px]">Time</TableHead>
                    <TableHead className="w-[150px]">Category</TableHead>
                    <TableHead>Narration</TableHead>
                    <TableHead className="w-[150px]">Payment</TableHead>
                    <TableHead className="text-right w-[120px]">Amount</TableHead>
                    <TableHead className="w-[50px]"><span className="sr-only">Actions</span></TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {memoizedEntries.length > 0 ? (
                    memoizedEntries.map((entry) => (
                    <LedgerRow 
                        key={entry.id} 
                        entry={entry} 
                        isDayClosed={isDayClosed}
                        onRemoveEntry={handleRemoveEntry}
                        onEditEntry={handleEditEntry}
                    />
                    ))
                ) : (
                    <TableRow>
                    <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">
                        No transactions recorded for today.
                    </TableCell>
                    </TableRow>
                )}
                </TableBody>
            </Table>
            </div>
        </div>
      </AlertDialog>

      {isDialogOpen && (
        <LedgerEntryDialog
            staffId={staffId}
            entry={selectedEntry}
            open={isDialogOpen}
            onOpenChange={handleDialogChange}
        />
      )}
    </>
  );
}

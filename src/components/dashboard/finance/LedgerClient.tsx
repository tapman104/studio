'use client';

import { useState, useMemo } from 'react';
import type { LedgerEntry, Account } from '@/types';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { MoreHorizontal, PlusCircle } from 'lucide-react';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { LedgerEntryDialog } from './LedgerEntryDialog';
import { useToast } from '@/hooks/use-toast';
import { deleteLedgerEntry } from '@/lib/firebase/firestore.client';
import { format } from 'date-fns';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import type { DateRange } from 'react-day-picker';
import { download, generateCsv, mkConfig } from 'export-to-csv';

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
};

// This is a simplified CSV export config. 
const csvConfig = mkConfig({ 
    fieldSeparator: ',',
    decimalSeparator: '.',
    useKeysAsHeaders: true,
});

export default function LedgerClient({ initialEntries, accounts, staffId }: { initialEntries: LedgerEntry[], accounts: Account[], staffId: string }) {
    const [entries, setEntries] = useState(initialEntries);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedEntry, setSelectedEntry] = useState<LedgerEntry | undefined>(undefined);
    const [dateRange, setDateRange] = useState<DateRange | undefined>();
    const [search, setSearch] = useState('');
    const { toast } = useToast();

    const accountMap = useMemo(() => new Map(accounts.map(acc => [acc.id, acc])), [accounts]);

    const filteredEntries = useMemo(() => {
        return entries.filter(entry => {
            const entryDate = new Date(entry.date);
            const inDateRange = !dateRange || (
                (!dateRange.from || entryDate >= dateRange.from) &&
                (!dateRange.to || entryDate <= dateRange.to)
            );

            const searchLower = search.toLowerCase();
            const inSearch = !search || 
                entry.narration.toLowerCase().includes(searchLower) ||
                accountMap.get(entry.debitAccountId)?.name.toLowerCase().includes(searchLower) ||
                accountMap.get(entry.creditAccountId)?.name.toLowerCase().includes(searchLower);

            return inDateRange && inSearch;
        });
    }, [entries, dateRange, search, accountMap]);


    const handleEdit = (entry: LedgerEntry) => {
        toast({ variant: 'destructive', title: "Not Implemented", description: "Editing requires a reversal flow which is not yet implemented." });
        // setSelectedEntry(entry);
        // setIsDialogOpen(true);
    };

    const handleDelete = async (entry: LedgerEntry) => {
        if (!confirm('Are you sure you want to delete this ledger entry? This will reverse the transaction and affect summaries.')) return;
        try {
            await deleteLedgerEntry(staffId, entry.id);
            toast({ title: "Ledger Entry Deleted", description: "The entry has been successfully deleted and its financial impact reversed." });
        } catch (error: any) {
            toast({ variant: 'destructive', title: "Error", description: error.message || "Failed to delete entry." });
        }
    };
    
    const handleAddNew = () => {
        setSelectedEntry(undefined);
        setIsDialogOpen(true);
    };

    const handleExport = () => {
        if (filteredEntries.length === 0) {
            toast({ variant: 'destructive', title: "No Data", description: "There is no data to export."});
            return;
        }

        const dataToExport = filteredEntries.map(e => ({
            date: e.date,
            narration: e.narration,
            amount: e.amount,
            debitAccount: accountMap.get(e.debitAccountId)?.name,
            creditAccount: accountMap.get(e.creditAccountId)?.name,
            type: e.type,
            isReversed: e.isReversed,
        }));

        const csv = generateCsv(csvConfig)(dataToExport);
        download(csvConfig)(csv);
    };
    
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight font-headline">General Ledger</h1>
                    <p className="text-muted-foreground">View, add, and manage all financial transactions.</p>
                </div>
                <div className="flex gap-2">
                     <Button onClick={handleExport} variant="outline" size="sm" className="h-8">Export to CSV</Button>
                     <Button onClick={handleAddNew} size="sm" className="h-8 gap-1">
                        <PlusCircle className="h-3.5 w-3.5" />
                        <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add Entry</span>
                    </Button>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Filters</CardTitle>
                    <CardDescription>Refine the entries shown in the table below.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col md:flex-row gap-4">
                        <Input 
                            placeholder="Search by narration or account..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                         <Popover>
                            <PopoverTrigger asChild>
                            <Button
                                id="date"
                                variant={"outline"}
                                className={cn(
                                "w-full md:w-[300px] justify-start text-left font-normal",
                                !dateRange && "text-muted-foreground"
                                )}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {dateRange?.from ? (
                                dateRange.to ? (
                                    <>
                                    {format(dateRange.from, "LLL dd, y")} -{" "}
                                    {format(dateRange.to, "LLL dd, y")}
                                    </>
                                ) : (
                                    format(dateRange.from, "LLL dd, y")
                                )
                                ) : (
                                <span>Pick a date range</span>
                                )}
                            </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                                initialFocus
                                mode="range"
                                defaultMonth={dateRange?.from}
                                selected={dateRange}
                                onSelect={setDateRange}
                                numberOfMonths={2}
                            />
                            </PopoverContent>
                        </Popover>
                         <Button variant="ghost" onClick={() => { setSearch(''); setDateRange(undefined);}}>Clear</Button>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Narration</TableHead>
                                <TableHead>Debit Account</TableHead>
                                <TableHead>Credit Account</TableHead>
                                <TableHead className="text-right">Amount</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredEntries.length > 0 ? filteredEntries.map(entry => (
                                <TableRow key={entry.id} className={entry.isReversed ? 'bg-destructive/10' : ''}>
                                    <TableCell>{format(new Date(entry.date), 'dd MMM yyyy')}</TableCell>
                                    <TableCell>
                                        <p className="font-medium">{entry.narration}</p>
                                        <p className="text-xs text-muted-foreground capitalize">{entry.type}</p>
                                    </TableCell>
                                    <TableCell>{accountMap.get(entry.debitAccountId)?.name || 'N/A'}</TableCell>
                                    <TableCell>{accountMap.get(entry.creditAccountId)?.name || 'N/A'}</TableCell>
                                    <TableCell className="text-right">{formatCurrency(entry.amount)}</TableCell>
                                    <TableCell className="text-right">
                                         <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" className="h-8 w-8 p-0">
                                                    <span className="sr-only">Open menu</span>
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onClick={() => handleEdit(entry)}>Edit (Reverse)</DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleDelete(entry)} className="text-destructive">Delete (Reverse)</DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            )) : (
                                 <TableRow>
                                    <TableCell colSpan={6} className="text-center h-48 text-muted-foreground">No ledger entries found for the selected filters.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
            
            <LedgerEntryDialog
                isOpen={isDialogOpen}
                setIsOpen={setIsDialogOpen}
                entry={selectedEntry}
                staffId={staffId}
                accounts={accounts}
            />
        </div>
    );
}

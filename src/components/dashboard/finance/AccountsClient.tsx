'use client';

import { useState, useMemo } from 'react';
import type { Account, AccountType } from '@/types';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, PlusCircle } from 'lucide-react';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { AccountDialog } from './AccountDialog';
import { deleteAccount } from '@/lib/firebase/firestore.client';
import { useToast } from '@/hooks/use-toast';

const ACCOUNT_TYPES_ORDER: AccountType[] = ["Assets", "Liabilities", "Equity", "Income", "Expenses"];

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
};

export default function AccountsClient({ accounts, staffId }: { accounts: Account[], staffId: string }) {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedAccount, setSelectedAccount] = useState<Account | undefined>(undefined);
    const { toast } = useToast();

    const groupedAccounts = useMemo(() => {
        const result = new Map<AccountType, Account[]>();
        ACCOUNT_TYPES_ORDER.forEach(type => result.set(type, []));
        
        for (const account of accounts) {
            const group = result.get(account.type);
            if (group) {
                group.push(account);
            }
        }
        return result;
    }, [accounts]);

    const handleEdit = (account: Account) => {
        setSelectedAccount(account);
        setIsDialogOpen(true);
    };

    const handleDelete = async (accountId: string) => {
        if (!confirm('Are you sure you want to delete this account? This action cannot be undone.')) return;
        try {
            await deleteAccount(staffId, accountId);
            toast({ title: "Account Deleted", description: "The account has been removed from the chart of accounts." });
        } catch (error: any) {
            toast({ variant: 'destructive', title: "Error", description: error.message || "Failed to delete account." });
        }
    };
    
    const handleAddNew = () => {
        setSelectedAccount(undefined);
        setIsDialogOpen(true);
    };
    
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight font-headline">Chart of Accounts</h1>
                    <p className="text-muted-foreground">Manage the foundational accounts for your financial ledger.</p>
                </div>
                <Button onClick={handleAddNew} size="sm" className="h-8 gap-1">
                    <PlusCircle className="h-3.5 w-3.5" />
                    <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add Account</span>
                </Button>
            </div>

            <div className="space-y-8">
                {Array.from(groupedAccounts.entries()).map(([type, accs]) => (
                    <Card key={type}>
                        <CardHeader>
                            <CardTitle>{type}</CardTitle>
                            <CardDescription>Accounts classified under {type}.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Opening Balance</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {accs.length > 0 ? accs.map(acc => (
                                        <TableRow key={acc.id}>
                                            <TableCell className="font-medium">{acc.name}</TableCell>
                                            <TableCell>{formatCurrency(acc.openingBalance)} <span className="text-xs capitalize text-muted-foreground">{acc.openingBalanceType}</span></TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" className="h-8 w-8 p-0">
                                                            <span className="sr-only">Open menu</span>
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem onClick={() => handleEdit(acc)}>Edit</DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => handleDelete(acc.id)} className="text-destructive">Delete</DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    )) : (
                                        <TableRow>
                                            <TableCell colSpan={3} className="text-center h-24 text-muted-foreground">No accounts of this type.</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                ))}
            </div>
            
            <AccountDialog
                isOpen={isDialogOpen}
                setIsOpen={setIsDialogOpen}
                account={selectedAccount}
                staffId={staffId}
            />
        </div>
    );
}

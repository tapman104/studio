import { getLedgerEntries } from '@/lib/firebase/firestore.server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LedgerEntry } from '@/types';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from '@/components/ui/table';
import { format } from 'date-fns';

function StatCard({ title, value, className }: { title: string; value: string, className?: string }) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${className}`}>{value}</div>
        </CardContent>
      </Card>
    );
}

export default async function LedgerPage() {
    const entries = await getLedgerEntries();
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayEntries = entries.filter(e => new Date(e.date) >= today);
    const oldEntries = entries.filter(e => new Date(e.date) < today);

    const calculateBalance = (entries: LedgerEntry[]) => {
        return entries.reduce((acc, entry) => {
            return entry.type === 'income' ? acc + entry.amount : acc - entry.amount;
        }, 0);
    };

    const oldBalance = calculateBalance(oldEntries);
    
    const todayIncome = todayEntries.filter(e => e.type === 'income').reduce((sum, e) => sum + e.amount, 0);
    const todayExpense = todayEntries.filter(e => e.type === 'expense').reduce((sum, e) => sum + e.amount, 0);
    const todayBalance = todayIncome - todayExpense;

    const totalIncome = entries.filter(e => e.type === 'income').reduce((sum, e) => sum + e.amount, 0);
    const totalExpense = entries.filter(e => e.type === 'expense').reduce((sum, e) => sum + e.amount, 0);
    const totalBalance = totalIncome - totalExpense;

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline">Ledger</h1>
                <p className="text-muted-foreground">View your financial overview and balances.</p>
            </div>
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <StatCard title="Old Balance" value={formatCurrency(oldBalance)} />
                <StatCard title="Today's Balance" value={formatCurrency(todayBalance)} className={todayBalance >= 0 ? 'text-green-600' : 'text-red-600'} />
                <StatCard title="Today's Closing Balance" value={formatCurrency(totalBalance)} />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <StatCard title="Total Profit (Income)" value={formatCurrency(totalIncome)} className="text-green-600" />
                <StatCard title="Total Expense" value={formatCurrency(totalExpense)} className="text-red-600" />
                <StatCard title="Net Balance" value={formatCurrency(totalBalance)} className={totalBalance >= 0 ? 'text-green-600' : 'text-red-600'}/>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Recent Transactions</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead className="text-right">Amount</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {entries.slice(0, 10).map(entry => (
                                <TableRow key={entry.id}>
                                    <TableCell>{format(new Date(entry.date), 'PP')}</TableCell>
                                    <TableCell>{entry.description}</TableCell>
                                    <TableCell>
                                        <span className={`capitalize px-2 py-1 text-xs rounded-full ${entry.type === 'income' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                            {entry.type}
                                        </span>
                                    </TableCell>
                                    <TableCell className={`text-right font-medium ${entry.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                                        {entry.type === 'income' ? '+' : '-'} {formatCurrency(entry.amount)}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

        </div>
    )
}

'use client';

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';

type HelpPanelProps = {
    isVisible: boolean;
    setHelpVisible: (visible: boolean) => void;
};

const HelpSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="mb-6">
        <h3 className="font-semibold text-lg mb-2 text-primary">{title}</h3>
        <div className="space-y-2 text-muted-foreground">{children}</div>
    </div>
);

export default function HelpPanel({ isVisible, setHelpVisible }: HelpPanelProps) {
    return (
        <Sheet open={isVisible} onOpenChange={setHelpVisible}>
            <SheetContent className="w-full sm:max-w-md">
                <SheetHeader className="mb-4">
                    <SheetTitle className="font-headline text-2xl">Understanding Your Finances</SheetTitle>
                    <SheetDescription>A simple guide to the terms used in this module.</SheetDescription>
                </SheetHeader>
                <ScrollArea className="h-[calc(100vh-8rem)] pr-4">
                    <HelpSection title="Simple Daily Finance View">
                        <p>This is the default view, designed for quick, at-a-glance updates on your daily business performance.</p>
                        <ul className="list-disc list-inside space-y-1">
                            <li><strong>Profit:</strong> Total income received today.</li>
                            <li><strong>Expense:</strong> Total money spent today.</li>
                            <li><strong>Today's Balance:</strong> The net result of today's activity (Profit - Expense).</li>
                            <li><strong>Old Balance:</strong> The closing balance from yesterday.</li>
                            <li><strong>Closing Balance:</strong> The final balance at the end of today (Old Balance + Today's Balance).</li>
                        </ul>
                    </HelpSection>

                    <HelpSection title="What is a Ledger?">
                        <p>The "Ledger" is the master record of all financial transactions in your business. Every time money moves, it's recorded here. It’s the single source of truth for your finances.</p>
                    </HelpSection>

                     <HelpSection title="How Simple Entries Work">
                        <p>Even in "Simple Mode," you are using a real double-entry accounting system!</p>
                        <ul className="list-disc list-inside space-y-1">
                            <li>When you record <strong>Income</strong>, the system automatically makes a 'Debit' to your 'Cash' account and a 'Credit' to your 'Sales Income' account.</li>
                            <li>When you record an <strong>Expense</strong>, the system 'Debits' an 'Expense' account and 'Credits' your 'Cash' account.</li>
                        </ul>
                        <p className="mt-2 text-sm italic">This ensures your books are always balanced, even if you only see the simple view.</p>
                    </HelpSection>

                    <HelpSection title="Advanced Accounting Mode">
                        <p>This mode gives you full access to the double-entry accounting system.</p>
                        <ul className="list-disc list-inside space-y-1">
                            <li><strong>Chart of Accounts:</strong> The complete list of all financial categories (accounts) for your business, like 'Bank', 'Rent Expense', etc.</li>
                            <li><strong>General Ledger:</strong> The detailed table showing all transactions, including the debit and credit accounts for each.</li>
                            <li><strong>Reports:</strong> Financial statements like Profit & Loss and Balance Sheets are generated from this data (feature coming soon).</li>
                        </ul>
                    </HelpSection>
                    
                </ScrollArea>
            </SheetContent>
        </Sheet>
    );
}

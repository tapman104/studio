
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  AreaChart,
  BookText,
  CalendarDays,
  CircleDollarSign,
  Download,
  Printer,
  Search,
  Settings,
  Sheet,
} from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
  } from '@/components/ui/dialog';
import { Input } from '../ui/input';

type QuickLinkButtonProps = {
    href?: string;
    onClick?: () => void;
    icon: React.ElementType;
    label: string;
    'aria-label': string;
  };
  
const QuickLinkButton: React.FC<QuickLinkButtonProps> = ({ href, onClick, icon: Icon, label, 'aria-label': ariaLabel }) => {
    const content = (
        <Button
          variant="outline"
          className="h-9 w-full justify-start rounded-full bg-background/50 border-primary/20 text-sm font-normal text-foreground hover:bg-primary/10 hover:border-primary/50 focus:border-primary/80"
          onClick={onClick}
          aria-label={ariaLabel}
        >
          <Icon className="h-4 w-4 mr-2" />
          <span>{label}</span>
        </Button>
      );

    if (href) {
        return <Link href={href}>{content}</Link>;
    }

    return content;
};

const SearchModal = ({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) => {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
             <DialogContent>
                <DialogHeader>
                    <DialogTitle>Search Transactions</DialogTitle>
                </DialogHeader>
                <div className="py-4">
                    <Input placeholder="Search by note, category, or amount..." />
                    {/* Add date pickers and filters here */}
                </div>
            </DialogContent>
        </Dialog>
    )
}

type QuickLinksProps = {
  staffId: string;
  onExport: () => void;
  onPrint: () => void;
};

export const QuickLinks: React.FC<QuickLinksProps> = ({ staffId, onExport, onPrint }) => {
    const [isSearchOpen, setIsSearchOpen] = useState(false);

    const links: QuickLinkButtonProps[] = [
        { href: `/staff/finance/reports/daily`, icon: AreaChart, label: 'Daily Report', 'aria-label': 'View Daily Report' },
        { href: `/staff/finance/transactions`, icon: Sheet, label: 'All Transactions', 'aria-label': 'View All Transactions' },
        { href: `/staff/finance/transactions?filter=customer-credit`, icon: BookText, label: 'Credit Book', 'aria-label': 'View Customer Credit Book' },
        { href: `/staff/finance/transactions?filter=supplier-credit`, icon: CircleDollarSign, label: 'Supplier Dues', 'aria-label': 'View Supplier Dues' },
        { onClick: onExport, icon: Download, label: 'Export CSV', 'aria-label': 'Export data to CSV' },
        { onClick: onPrint, icon: Printer, label: 'Print Slip', 'aria-label': 'Print 80mm summary slip' },
        { onClick: () => setIsSearchOpen(true), icon: Search, label: 'Search', 'aria-label': 'Search entries' },
        { href: `/staff/finance/reports/monthly`, icon: CalendarDays, label: 'Monthly', 'aria-label': 'View Monthly Summary' },
        { href: `/staff/finance/reports/yearly`, icon: CalendarDays, label: 'Yearly', 'aria-label': 'View Yearly Summary' },
        { href: `/staff/finance/settings`, icon: Settings, label: 'Settings', 'aria-label': 'View Finance Settings' },
    ];
    

  return (
    <>
        <div className="w-full sm:w-auto sm:ml-auto">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-none sm:flex sm:flex-wrap sm:justify-end sm:gap-2">
                {links.map((link) => (
                    <QuickLinkButton key={link.label} {...link} />
                ))}
            </div>
        </div>
        <SearchModal open={isSearchOpen} onOpenChange={setIsSearchOpen} />
    </>
  );
};

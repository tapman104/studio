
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
import { DayClose } from './DayClose';
import { DailySummary } from '@/types';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "@/components/ui/select"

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
          className="h-8 w-full justify-start rounded-md bg-card/50 border-border/50 text-sm font-normal text-muted-foreground hover:bg-primary/10 hover:border-primary/50 focus:border-primary/80"
          onClick={onClick}
          aria-label={ariaLabel}
        >
          <Icon className="h-4 w-4 mr-2" />
          <span>{label}</span>
        </Button>
      );

    if (href) {
        return <Link href={href} className="w-full">{content}</Link>;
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
  summary: DailySummary | null;
};

export const QuickLinks: React.FC<QuickLinksProps> = ({ staffId, onExport, onPrint, summary }) => {
    const [isSearchOpen, setIsSearchOpen] = useState(false);

    const links: QuickLinkButtonProps[] = [
        { href: `/staff/finance/reports`, icon: AreaChart, label: 'Daily Report', 'aria-label': 'View Daily Report' },
        { href: `/staff/finance/transactions`, icon: Sheet, label: 'All Transactions', 'aria-label': 'View All Transactions' },
        { href: `/staff/finance/credit-book`, icon: BookText, label: 'Credit Book', 'aria-label': 'View Customer Credit Book' },
        { href: `/staff/finance/supplier-dues`, icon: CircleDollarSign, label: 'Supplier Dues', 'aria-label': 'View Supplier Dues' },
    ];
    

  return (
    <>
        <div className="w-full p-3 bg-card rounded-lg border border-border/50">
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:flex lg:flex-row lg:items-center lg:justify-end gap-2">
                
                {links.map((link) => (
                    <QuickLinkButton key={link.label} {...link} />
                ))}

                {/* Actions */}
                <div className="col-span-2 sm:col-span-4 md:col-span-6 lg:flex lg:items-center gap-2 border-t border-border/50 lg:border-t-0 lg:border-l lg:pl-2 pt-2 lg:pt-0 mt-2 lg:mt-0 lg:ml-2">
                    <Button variant="outline" size="sm" onClick={onExport} className="w-full lg:w-auto h-8 text-muted-foreground"><Download className="h-4 w-4 mr-2" />Export</Button>
                    <Button variant="outline" size="sm" onClick={onPrint} className="w-full lg:w-auto h-8 text-muted-foreground"><Printer className="h-4 w-4 mr-2" />Print</Button>
                    <Button variant="outline" size="sm" onClick={() => setIsSearchOpen(true)} className="w-full lg:w-auto h-8 text-muted-foreground"><Search className="h-4 w-4 mr-2" />Search</Button>
                    <Select defaultValue="2024">
                        <SelectTrigger className="h-8 text-muted-foreground">
                            <SelectValue placeholder="Year" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="2024">2024</SelectItem>
                            <SelectItem value="2023">2023</SelectItem>
                        </SelectContent>
                    </Select>
                     <Select defaultValue="6">
                        <SelectTrigger className="h-8 text-muted-foreground">
                            <SelectValue placeholder="Month" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="6">June</SelectItem>
                            <SelectItem value="5">May</SelectItem>
                             <SelectItem value="4">April</SelectItem>
                        </SelectContent>
                    </Select>
                    {summary && <DayClose staffId={staffId} summary={summary} />}
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground"><Settings /></Button>
                </div>
            </div>
        </div>
        <SearchModal open={isSearchOpen} onOpenChange={setIsSearchOpen} />
    </>
  );
};

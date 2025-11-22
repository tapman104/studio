'use client';

import {
  LineChart,
  BookText,
  BookUser,
  Package,
  Download,
  Printer,
  Settings,
} from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type QuickLinkItem = {
  href?: string;
  label: string;
  icon: React.ElementType;
  action?: () => void;
  disabled?: boolean;
};

type QuickLinksProps = {
  staffId: string;
  onExport: () => void;
  onPrint: () => void;
};

export function QuickLinks({ staffId, onExport, onPrint }: QuickLinksProps) {
  const links: QuickLinkItem[] = [
    { href: `/staff/finance/reports`, label: 'Reports', icon: LineChart },
    { href: `/staff/finance/transactions`, label: 'Transactions', icon: BookText },
    { href: `/staff/finance/credit-book`, label: 'Credit Book', icon: BookUser, disabled: true },
    { href: `/staff/finance/supplier-dues`, label: 'Supplier Dues', icon: Package, disabled: true },
    { action: onExport, label: 'Export', icon: Download },
    { action: onPrint, label: 'Print Slip', icon: Printer },
    { href: `/staff/finance/settings`, label: 'Settings', icon: Settings, disabled: true },
  ];

  const renderLink = (link: QuickLinkItem) => {
    const content = (
      <>
        <link.icon className="h-4 w-4" />
        <span className="ml-2">{link.label}</span>
      </>
    );

    const commonClasses = 'flex items-center justify-center rounded-md h-9 px-3 text-sm font-medium transition-colors';
    
    if (link.disabled) {
      return (
         <Button key={link.label} variant="outline" className={cn(commonClasses)} disabled>
            {content}
        </Button>
      )
    }

    if (link.href) {
      return (
        <Link href={link.href} key={link.label} passHref>
             <Button variant="outline" asChild className={cn(commonClasses)}>
                <a>{content}</a>
            </Button>
        </Link>
      );
    }
    return (
      <Button
        key={link.label}
        variant="outline"
        onClick={link.action}
        className={cn(commonClasses)}
        aria-label={link.label}
      >
        {content}
      </Button>
    );
  };

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-end gap-2">
        {links.map(renderLink)}
      </div>
    </div>
  );
}

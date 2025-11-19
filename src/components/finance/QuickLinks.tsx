'use client';

import {
  LineChart,
  BookText,
  BookUser,
  Package,
  Download,
  Printer,
  Search,
  CalendarDays,
  Settings,
} from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

type QuickLinkItem = {
  href?: string;
  label: string;
  icon: React.ReactNode;
  action?: () => void;
};

type QuickLinksProps = {
  staffId: string;
  onExport: () => void;
  onPrint: () => void;
};

export function QuickLinks({ staffId, onExport, onPrint }: QuickLinksProps) {
  const links: QuickLinkItem[] = [
    { href: `/staff/finance/reports/daily`, label: 'Daily Report', icon: '📊' },
    { href: `/staff/finance/transactions`, label: 'All Transactions', icon: '📝' },
    { href: `/staff/finance/credit-book`, label: 'Credit Book', icon: '📒' },
    { href: `/staff/finance/supplier-dues`, label: 'Supplier Dues', icon: '📦' },
    { action: onExport, label: 'Export CSV', icon: '📤' },
    { action: onPrint, label: 'Print Slip', icon: '🖨️' },
    // { action: () => alert('Search functionality coming soon!'), label: 'Search', icon: '🔍' },
    { href: `/staff/finance/reports/monthly`, label: 'Monthly Summary', icon: '📅' },
    { href: `/staff/finance/reports/yearly`, label: 'Yearly Summary', icon: '📅' },
    { href: `/staff/finance/settings`, label: 'Settings', icon: '⚙️' },
  ];

  const renderLink = (link: QuickLinkItem) => {
    const content = (
      <>
        {link.icon}
        <span className="ml-2">{link.label}</span>
      </>
    );

    const commonClasses =
      'flex items-center justify-center rounded-full h-8 px-4 text-xs font-medium text-gray-300 border border-white/10 bg-slate-800/50 transition-all hover:bg-indigo-600/20 hover:border-indigo-500/50 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/50';

    if (link.href) {
      return (
        <Link href={link.href} key={link.label} className={commonClasses}>
          {content}
        </Link>
      );
    }
    return (
      <Button
        key={link.label}
        variant="ghost"
        onClick={link.action}
        className={commonClasses}
        aria-label={link.label}
      >
        {content}
      </Button>
    );
  };

  return (
    <div className="w-full">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:flex lg:flex-wrap lg:justify-end gap-2">
        {links.map(renderLink)}
      </div>
    </div>
  );
}

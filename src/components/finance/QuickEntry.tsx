
'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  ArrowDown,
  ArrowUp,
  CreditCard,
  Landmark,
  Plus,
  Wallet,
} from 'lucide-react';
import { LedgerEntryDialog } from './LedgerEntryDialog';
import type { PaymentMethod, PaymentType } from '@/types';

type QuickEntryButtonProps = {
  label: string;
  icon: React.ElementType;
  type: 'profit' | 'expense';
  payment: { type: PaymentType; method: PaymentMethod };
  onClick: () => void;
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link" | null | undefined;
};

const QuickEntryButton = ({ label, icon: Icon, onClick, variant = "secondary" }: Omit<QuickEntryButtonProps, 'type' | 'payment'> & { variant?: any }) => (
  <Button variant={variant} className="h-16 text-base flex-1" onClick={onClick}>
    <Icon className="h-5 w-5 mr-2" />
    {label}
  </Button>
);

type QuickEntryConfig = {
    label: string;
    icon: React.ElementType;
    type: 'profit' | 'expense';
    payment: { type: PaymentType; method: PaymentMethod };
    variant: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link" | null | undefined;
}

const buttons: QuickEntryConfig[] = [
    { label: 'Online ↑', icon: ArrowUp, type: 'profit', payment: { type: 'online', method: 'upi'}, variant: 'default' },
    { label: 'Cash ↑', icon: ArrowUp, type: 'profit', payment: { type: 'offline', method: 'cash' }, variant: 'default' },
    { label: 'Credit Sale ↑', icon: CreditCard, type: 'profit', payment: { type: 'credit', method: 'customer-credit'}, variant: 'default' },
    { label: 'Expense ↓', icon: ArrowDown, type: 'expense', payment: { type: 'offline', method: 'cash'}, variant: 'destructive' },
    { label: 'Credit Buy ↓', icon: Landmark, type: 'expense', payment: { type: 'credit', method: 'supplier-credit'}, variant: 'destructive' },
    { label: 'Quick Profit', icon: Plus, type: 'profit', payment: { type: 'offline', method: 'cash'}, variant: 'secondary' },
]

export function QuickEntry({ staffId }: { staffId: string }) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogProps, setDialogProps] = useState<Partial<QuickEntryButtonProps>>({});

  const handleButtonClick = (props: QuickEntryButtonProps) => {
    setDialogProps(props);
    setIsDialogOpen(true);
  };

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {buttons.map(btn => (
            <QuickEntryButton
                key={btn.label}
                label={btn.label}
                icon={btn.icon}
                variant={btn.variant}
                onClick={() => handleButtonClick(btn)}
            />
        ))}
      </div>
      <LedgerEntryDialog
        staffId={staffId}
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        quickEntryType={dialogProps.type}
        quickEntryPayment={dialogProps.payment}
      />
    </>
  );
}

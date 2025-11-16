import type { User as FirebaseUser } from 'firebase/auth';

export interface User extends Omit<FirebaseUser, 'role'> {
  uid: string;
  email?: string | null;
  name?: string | null;
  displayName?: string | null;
  role?: 'admin' | 'staff' | 'customer';
  disabled?: boolean;
  phoneNumber?: string | null;
  photoURL?: string | null;
  billingAddress?: {
    street?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  }
}

export type Service = {
  id: string;
  name: string;
  description: string;
  price: number;
};

export type Order = {
  id:string;
  customerId: string;
  customerName?: string;
  serviceId: string;
  serviceName?: string;
  status: 'Pending' | 'In Progress' | 'Completed' | 'Cancelled';
  createdAt: Date;
};

export interface Activity {
  id: string;
  userId: string;
  userName: string;
  action: string;
  timestamp: Date;
  status: 'success' | 'failed';
  ipAddress?: string;
  page?: string;
  details?: string;
};

export type LedgerEntry = {
    id: string;
    type: 'income' | 'expense';
    amount: number;
    description: string;
    date: Date;
};

export type LogActivity = (data: {
    action: string;
    status: 'success' | 'failed';
    description: string;
}) => Promise<void>;

export type SiteFooterConfig = {
  aboutTitle?: string;
  aboutDescription?: string;
  contactTitle?: string;
  contactAddress?: string;
  contactWhatsappUrl?: string;
  contactYoutubeUrl?: string;
  contactTelegramUrl?: string;
  legalTitle?: string;
  legalPrivacyUrl?: string;
  legalTermsUrl?: string;
  legalRefundUrl?: string;
  copyrightText?: string;
}

export type LegalContentConfig = {
    privacyPolicy?: string;
    termsAndConditions?: string;
    refundPolicy?: string;
}

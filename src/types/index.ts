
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

export type LedgerEntry = {
    id: string;
    type: 'income' | 'expense';
    amount: number;
    description: string;
    date: Date;
};

export type ActivityAction = 
  // User auth
  | 'user-login'
  | 'user-logout'
  | 'user-signup' // alias for user-created
  | 'user-created'
  | 'user-deleted'
  | 'email-verified'
  | 'password-reset-requested'
  | 'password-reset-completed'
  // User profile
  | 'user-profile-update'
  // User status by admin
  | 'admin-user-role-change'
  | 'admin-user-status-change' // general status
  | 'user-promoted'
  | 'user-demoted'
  | 'user-banned'
  | 'user-unbanned'
  | 'user-suspended'
  | 'user-unsuspended'
  | 'admin-create-user-doc'
  // Service management
  | 'service-create'
  | 'service-update'
  | 'service-delete'
  // Order management
  | 'order-create'
  | 'order-status-update'
  // System events
  | 'system-event'

export type Activity = {
  id: string;
  userId: string;
  user?: string; // email
  action: ActivityAction;
  status: 'success' | 'failure' | 'info';
  details?: Record<string, any>;
  ipAddress?: string | null;
  timestamp: Date;
};

export type SiteConfig = {
  hero?: {
    title?: string;
    subtitle?: string;
    buttonText?: string;
  },
  services?: {
    title?: string;
    features?: {
      title: string;
      description: string;
    }[];
  },
  contact?: {
    title?: string;
    address?: string;
    whatsappUrl?: string;
    youtubeUrl?: string;
    telegramUrl?: string;
  },
  legal?: {
    termsAndConditions?: string;
    privacyPolicy?: string;
    refundPolicy?: string;
  },
  footer?: {
    aboutTitle?: string;
    aboutDescription?: string;
    legalTitle?: string;
    copyrightText?: string;
  }
}

    
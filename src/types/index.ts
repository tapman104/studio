
import type { User as FirebaseUser } from 'firebase/auth';
import type { Timestamp } from 'firebase/firestore';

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
  category: 'hardware' | 'software' | 'other';
  createdAt: Timestamp;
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

export type ActivityAction = 
  | 'user-login' | 'user-logout' | 'user-signup' | 'user-created' | 'user-deleted' | 'email-verified' 
  | 'password-reset-requested' | 'password-reset-completed' | 'user-profile-update' 
  | 'admin-user-role-change' | 'admin-user-status-change' | 'user-promoted' | 'user-demoted' 
  | 'user-banned' | 'user-unbanned' | 'user-suspended' | 'user-unsuspended' | 'admin-create-user-doc'
  | 'service-create' | 'service-update' | 'service-delete' | 'order-create' | 'order-status-update'
  | 'system-event'

export type Activity = {
  id: string;
  userId: string;
  user?: string;
  action: ActivityAction;
  status: 'success' | 'failure' | 'info';
  details?: Record<string, any>;
  ipAddress?: string | null;
  timestamp: Date;
};

export type SiteConfig = {
  hero?: { title?: string; subtitle?: string; buttonText?: string; };
  services?: { title?: string; features?: { title: string; description: string; }[]; };
  contact?: { title?: string; address?: string; whatsappUrl?: string; youtubeUrl?: string; telegramUrl?: string; };
  legal?: { termsAndConditions?: string; privacyPolicy?: string; refundPolicy?: string; };
  footer?: { aboutTitle?: string; aboutDescription?: string; legalTitle?: string; copyrightText?: string; }
}

// --- REPAIR WORKFLOW TYPES ---

export type RepairStatus = 'pending' | 'accepted' | 'scheduled' | 'in_progress' | 'ready' | 'completed' | 'cancelled' | 'no_show';
export type PaymentStatus = 'unpaid' | 'partial' | 'paid';
export type PaymentMode = 'cash' | 'upi' | 'card' | 'online_gateway' | 'credit';


export type RepairOrder = {
    id: string;
    userId: string;
    userName: string;
    deviceType: 'mobile' | 'laptop' | 'tablet' | 'other';
    deviceBrand: string;
    deviceModel: string;
    category: 'hardware' | 'software' | 'other';
    issueDescription: string;
    actualIssue?: string;
    serviceName?: string;
    issuePhotos: string[];
    preferredDate?: Timestamp;
    scheduledDate?: Timestamp;
    status: RepairStatus;
    assignedStaffId?: string;
    assignedStaffName?: string;
    estimatedAmount?: number;
    finalAmount?: number;
    discount?: number;
    tax?: number;
    paymentStatus: PaymentStatus;
    paymentMode?: PaymentMode;
    paymentRefId?: string;
    paidAt?: Timestamp;
    isDeleted?: boolean;
    createdAt: Timestamp;
    updatedAt: Timestamp;
}

export type RepairOrderLog = {
    id: string;
    orderId: string;
    actorId: string;
    actorRole: 'customer' | 'staff' | 'admin' | 'system';
    action: string;
    fromStatus?: RepairStatus;
    toStatus?: RepairStatus;
    note?: string;
    createdAt: Timestamp;
}

// --- FINANCE SYSTEM TYPES ---

export type PaymentType = "online" | "offline" | "credit";
export type PaymentMethod = "cash" | "upi" | "wallet" | "card" | "bank-transfer" | "customer-credit" | "supplier-credit" | "repair_payment";

export type LedgerEntry = {
    id: string;
    orderId?: string;
    amount: number;
    type: "profit" | "expense";
    category: string;
    note?: string;
    paymentType: PaymentType;
    paymentMethod: PaymentMethod;
    customerId?: string | null;
    supplierId?: string | null;
    recordedBy: string; // staffId
    date: Timestamp;
    dayClosed: boolean;
    createdAt: Timestamp;
    updatedAt: Timestamp;
};

export type Transaction = {
    id: string;
    originalLedgerId: string;
    operation: "CREATE" | "UPDATE" | "DELETE";
    data: LedgerEntry | { before: LedgerEntry; after: LedgerEntry };
    timestamp: Timestamp;
};

export type CashierBreakdown = {
    [staffId: string]: {
        profit: number;
        expense: number;
        online: number;
        offline: number;
    }
};

export type DailySummary = {
    id: string; // YYYY-MM-DD
    date: Date;
    oldBalance: number;
    profit: number;
    expense: number;
    onlineTotal: number;
    offlineTotal: number;
    creditReceived: number;
    creditGiven: number;
    todaysBalance: number;
    closingBalance: number;
    cashierBreakdown: CashierBreakdown;
    isClosed: boolean;
    createdAt: Timestamp;
    updatedAt: Timestamp;

    // Derived fields for UI
    openingBalance?: number;
    todayProfit?: number;
    todayExpense?: number;
    todayNet?: number;
    cash?: number;
    online?: number;
    credit?: number;
};

export type AggregatedSummary = {
    id: string; // YYYY-WW or YYYY-MM or YYYY
    startDate: Timestamp;
    endDate: Timestamp;
    profit: number;
    expense: number;
    netBalance: number;
    onlineTotal: number;
    offlineTotal: number;
    creditReceived: number;
    creditGiven: number;
    closingBalance: number;
    createdAt: Timestamp;
    updatedAt: Timestamp;
}

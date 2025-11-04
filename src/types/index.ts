import type { User as FirebaseUser } from 'firebase/auth';

export interface User extends Omit<FirebaseUser, 'role'> {
  uid: string;
  email?: string | null;
  name?: string | null;
  displayName?: string | null;
  role?: 'admin' | 'staff' | 'customer';
  disabled?: boolean;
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
  description: string;
  timestamp: Date;
};

export type LedgerEntry = {
    id: string;
    type: 'income' | 'expense';
    amount: number;
    description: string;
    date: Date;
};

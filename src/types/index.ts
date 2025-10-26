import type { User as FirebaseUser } from 'firebase/auth';

export interface User extends FirebaseUser {
  role?: 'admin' | 'staff' | 'customer';
}

export type Service = {
  id: string;
  name: string;
  description: string;
  price: number;
};

export type Order = {
  id: string;
  customerId: string;
  customerName?: string;
  serviceId: string;
  serviceName?: string;
  status: 'Pending' | 'In Progress' | 'Completed' | 'Cancelled';
  createdAt: Date;
};

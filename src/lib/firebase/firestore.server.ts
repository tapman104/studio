
import { db as adminDb } from './server-config';
import type { Service, Order, User, Activity, LedgerEntry } from '@/types';
import { siteConfig as defaultConfig, SiteConfig, defaultFooterHtml } from '@/lib/site-config';

// Services CRUD - These are called from server components
export const getServices = async (): Promise<Service[]> => {
    if (!adminDb) return [];
    const servicesCol = adminDb.collection('services');
    const serviceSnapshot = await servicesCol.get();
    return serviceSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Service));
};

// This function is called from server components
export const getOrders = async (): Promise<Order[]> => {
    if (!adminDb) return [];
    const ordersCol = adminDb.collection('orders');
    const usersCol = adminDb.collection('users');
    const [orderSnapshot, usersSnapshot] = await Promise.all([ordersCol.get(), usersCol.get()]);
    
    const users = Object.fromEntries(usersSnapshot.docs.map(doc => [doc.id, doc.data()]));
    
    const orders = orderSnapshot.docs.map(doc => {
        const data = doc.data();
        const createdAt = (data.createdAt as FirebaseFirestore.Timestamp).toDate();
        return {
            id: doc.id,
            ...data,
            customerName: users[data.customerId]?.name || 'Unknown User',
            createdAt: createdAt,
        } as Order;
    });
    return orders.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
};

// This function can be called from client or server. Let's make it robust.
export const getCustomerOrders = async (customerId: string): Promise<Order[]> => {
    if (!adminDb) return [];
    const ordersQuery = adminDb.collection('orders').where('customerId', '==', customerId);
    const serviceSnapshot = await adminDb.collection('services').get();

    const [orderSnapshot] = await Promise.all([ordersQuery.get()]);

    const serviceMap = Object.fromEntries(serviceSnapshot.docs.map(s => [s.id, s.data().name]));

    const orders = orderSnapshot.docs.map(doc => {
        const data = doc.data();
        const createdAt = (data.createdAt as FirebaseFirestore.Timestamp).toDate();
        return {
            id: doc.id,
            ...data,
            serviceName: serviceMap[data.serviceId] || 'Unknown Service',
            createdAt: createdAt,
        } as Order;
    });

    return orders.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
};

// This function is called from server components
export const getUsers = async (): Promise<User[]> => {
    if (!adminDb) return [];
    const usersCol = adminDb.collection('users');
    const usersSnapshot = await usersCol.get();
    // Ensure the document ID is always included as the uid
    return usersSnapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as User));
};

export const getActivityLogs = async (): Promise<Activity[]> => {
    if (!adminDb) return [];
    const activityCol = adminDb.collection('activity').orderBy('timestamp', 'desc');
    const usersCol = adminDb.collection('users');
    const [activitySnapshot, usersSnapshot] = await Promise.all([activityCol.get(), usersCol.get()]);
    
    const users = Object.fromEntries(usersSnapshot.docs.map(doc => [doc.id, doc.data()]));

    return activitySnapshot.docs.map(doc => {
        const data = doc.data();
        const timestamp = (data.timestamp as FirebaseFirestore.Timestamp).toDate();
        const user = users[data.userId] || {};
        return {
            id: doc.id,
            ...data,
            userName: user.name || 'System Action',
            userEmail: user.email || 'N/A',
            timestamp: timestamp,
        } as Activity;
    });
}

export const getLedgerEntries = async (): Promise<LedgerEntry[]> => {
    if (!adminDb) return [];
    const ledgerCol = adminDb.collection('ledger').orderBy('date', 'desc');
    const ledgerSnapshot = await ledgerCol.get();
    return ledgerSnapshot.docs.map(doc => {
        const data = doc.data();
        const date = (data.date as FirebaseFirestore.Timestamp).toDate();
        return {
            id: doc.id,
            ...data,
            date,
        } as LedgerEntry;
    });
};

export const getSiteConfig = async (): Promise<SiteConfig> => {
    if (!adminDb) {
        console.warn('Firestore admin not available, returning default config.');
        return defaultConfig;
      }
    const configDocRef = adminDb.collection('config').doc('site');
    const configDoc = await configDocRef.get();

    if (!configDoc.exists) {
      console.warn("Site config document not found. Returning default config. Please seed the database by visiting /seed-db");
      return defaultConfig;
    }
    
    const fetchedConfig = configDoc.data() || {};
    
    // Deep merge fetched config with defaults to ensure all keys are present and prevent errors.
    return { ...defaultConfig, ...fetchedConfig };
  };

export const getFooterHtml = async (): Promise<string> => {
    if (!adminDb) {
        console.warn('Firestore admin not available, returning default footer.');
        return defaultFooterHtml;
    }
    const footerDocRef = adminDb.collection('siteConfig').doc('footer');
    const footerDoc = await footerDocRef.get();

    if (!footerDoc.exists) {
        console.warn("Footer config document not found. Returning default footer.");
        return defaultFooterHtml;
    }
    
    return footerDoc.data()?.html || defaultFooterHtml;
}

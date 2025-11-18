
import { db as adminDb } from './server-config';
import type { Service, Order, User, LedgerEntry, SiteConfig, Activity } from '@/types';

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

export const getActivityLogs = async (limitCount = 100): Promise<Activity[]> => {
    if (!adminDb) return [];
    const activityCol = adminDb.collection('activity').orderBy('timestamp', 'desc').limit(limitCount);
    const activitySnapshot = await activityCol.get();
    return activitySnapshot.docs.map(doc => {
        const data = doc.data();
        const timestamp = (data.timestamp as FirebaseFirestore.Timestamp)?.toDate();
        return {
            id: doc.id,
            ...data,
            timestamp,
        } as Activity;
    });
};

export const getLedgerEntries = async (): Promise<LedgerEntry[]> => {
    if (!adminDb) return [];
    const ledgerCol = adminDb.collection('finance/ledger').orderBy('date', 'desc');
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

export const getSiteContentConfig = async (): Promise<SiteConfig> => {
    const defaultConfig: SiteConfig = {
      hero: {
        title: 'Welcome to 4u care',
        subtitle: 'Your one-stop solution for all software & hardware needs.',
        buttonText: 'Book an Appointment',
      },
      services: {
        title: 'Our Core Services',
        features: [
          { title: 'Software Solutions', description: 'Crafting custom software and providing expert support to ensure your digital tools run flawlessly.' },
          { title: 'Hardware Services', description: 'We offer trusted mobile hardware repairs for all brands and models. Get quick service with genuine parts and full customer satisfaction.' },
          { title: '24/7 Technical Support', description: 'Our round-the-clock remote service quickly resolves any software or hardware challenge to minimize your downtime.' },
        ],
      },
      contact: {
        title: 'Contact',
        address: '4u mobile kanjikode palakkad\nEmail: 4ucare@outlook.com',
        whatsappUrl: 'https://wa.me/918999903240',
        youtubeUrl: 'https://youtube.com/@aravindachu2355',
        telegramUrl: '',
      },
      legal: {
        termsAndConditions: `<h4>Diagnosis Charges:</h4>\n<p>A small fee may apply if you choose not to proceed with the repair after diagnosis.</p>\n<h4 class="mt-4">Data Safety:</h4>\n<p>Please back up your data before giving the device. We are not responsible for any data loss.</p>`,
        privacyPolicy: `<h4>Information Collection</h4>\n<p>We collect only the essential personal details, such as: Name, Email address, Phone number. This information is used solely for: Customer support and service updates, Warranty and licensing purposes, Communication related to your service requests.</p>`,
        refundPolicy: `<h4>Legal Framework (India):</h4>\n<ul class="list-disc list-inside space-y-1 mt-2">\n    <li><strong>Right to Repair (Consumer Rights Act, 2019):</strong> We adhere to principles ensuring your right to repair your devices.</li>\n</ul>`,
      },
      footer: {
        aboutTitle: 'About 4u care',
        aboutDescription: 'Your one-stop solution for all software & hardware needs. We are committed to providing top-notch service and 100% customer satisfaction.',
        legalTitle: 'Legal',
        copyrightText: `© ${new Date().getFullYear()} 4u care. All Rights Reserved.`,
      },
    };

    if (!adminDb) return defaultConfig;
    
    try {
        const contentDoc = await adminDb.collection('siteConfig').doc('content').get();
        if (contentDoc.exists) {
            // A deep merge would be better, but for this structure a shallow merge is okay for now.
            return { ...defaultConfig, ...contentDoc.data() };
        }
        return defaultConfig;
    } catch (error) {
        console.error("Error fetching site content config:", error);
        return defaultConfig;
    }
};

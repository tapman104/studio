
import { db as adminDb } from './server-config';
import type { Service, Order, User, Activity, LedgerEntry, SiteFooterConfig, LegalContentConfig } from '@/types';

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

export const getSiteFooterConfig = async (): Promise<SiteFooterConfig> => {
    const defaultConfig: SiteFooterConfig = {
        aboutTitle: 'About GalaxyUnlock',
        aboutDescription: 'Your one-stop solution for all software & hardware needs. We are committed to providing top-notch service and 100% customer satisfaction.',
        contactTitle: 'Contact',
        contactAddress: '4u mobile kanjikode palakkad\nEmail: 4ucare@outlook.com',
        contactWhatsappUrl: 'https://wa.me/918999903240',
        contactYoutubeUrl: 'https://youtube.com/@aravindachu2355',
        contactTelegramUrl: '',
        legalTitle: 'Legal',
        legalPrivacyUrl: '/legal#privacy',
        legalTermsUrl: '/legal#terms',
        legalRefundUrl: '/legal#legal',
        copyrightText: `© ${new Date().getFullYear()} GalaxyUnlock. All Rights Reserved.`
    };

    if (!adminDb) return defaultConfig;
    
    try {
        const footerDoc = await adminDb.collection('siteConfig').doc('footer').get();
        if (footerDoc.exists) {
            // Merge fetched data with defaults to ensure all fields are present
            return { ...defaultConfig, ...footerDoc.data() };
        }
        return defaultConfig;
    } catch (error) {
        console.error("Error fetching footer config:", error);
        return defaultConfig;
    }
};

export const getSiteLegalConfig = async (): Promise<LegalContentConfig> => {
    const defaultConfig: LegalContentConfig = {
        termsAndConditions: `<h4>Diagnosis Charges:</h4>
<p>A small fee may apply if you choose not to proceed with the repair after diagnosis.</p>
<h4 class="mt-4">Data Safety:</h4>
<p>Please back up your data before giving the device. We are not responsible for any data loss.</p>`,
        privacyPolicy: `<h4>Information Collection</h4>
<p>We collect only the essential personal details, such as: Name, Email address, Phone number. This information is used solely for: Customer support and service updates, Warranty and licensing purposes, Communication related to your service requests.</p>`,
        refundPolicy: `<h4>Legal Framework (India):</h4>
<ul class="list-disc list-inside space-y-1 mt-2">
    <li><strong>Right to Repair (Consumer Rights Act, 2019):</strong> We adhere to principles ensuring your right to repair your devices.</li>
</ul>`
    };

    if (!adminDb) return defaultConfig;
    
    try {
        const legalDoc = await adminDb.collection('siteConfig').doc('legal').get();
        if (legalDoc.exists) {
            return { ...defaultConfig, ...legalDoc.data() };
        }
        return defaultConfig;
    } catch (error) {
        console.error("Error fetching legal config:", error);
        return defaultConfig;
    }
};

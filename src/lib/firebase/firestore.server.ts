
import { db as adminDb } from './server-config';
import type { Service, RepairOrder, User, SiteConfig, Activity } from '@/types';
import { Query } from 'firebase-admin/firestore';

// Services CRUD - These are called from server components
export const getServices = async (): Promise<Service[]> => {
    if (!adminDb) return [];
    const servicesCol = adminDb.collection('services');
    const serviceSnapshot = await servicesCol.get();
    return serviceSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Service));
};

// This function is called from server components
export const getOrders = async (options: { userRole: 'admin' | 'staff' | 'customer', userId?: string }): Promise<RepairOrder[]> => {
    if (!adminDb) return [];
    
    const { userRole, userId } = options;
    let ordersQuery: Query = adminDb.collection('repairOrders');

    // For admins and staff, fetch all orders.
    if (userRole === 'admin' || userRole === 'staff') {
        // No additional filtering needed for admin/staff, they see all.
    } 
    // For customers, filter by their user ID.
    else if (userRole === 'customer' && userId) {
        ordersQuery = ordersQuery.where('userId', '==', userId);
    } else {
        // If role is not specified correctly, or it's a customer without a userId, return empty to be safe.
        console.warn(`getOrders called with invalid options, returning empty. Role: ${userRole}, UserId: ${userId}`);
        return [];
    }
    
    // Always order by most recent
    ordersQuery = ordersQuery.orderBy('createdAt', 'desc');
    
    const orderSnapshot = await ordersQuery.get();
    
    const orders = orderSnapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            // Make sure to convert Timestamps to serializable Dates
            createdAt: (data.createdAt as FirebaseFirestore.Timestamp)?.toDate() || new Date(),
            updatedAt: (data.updatedAt as FirebaseFirestore.Timestamp)?.toDate() || new Date(),
            preferredDate: (data.preferredDate as FirebaseFirestore.Timestamp)?.toDate(),
            scheduledDate: (data.scheduledDate as FirebaseFirestore.Timestamp)?.toDate(),
            paidAt: (data.paidAt as FirebaseFirestore.Timestamp)?.toDate(),
        } as RepairOrder;
    });
    return orders;
};


// This function can be called from client or server. Let's make it robust.
export const getCustomerOrders = async (customerId: string): Promise<RepairOrder[]> => {
    if (!adminDb) return [];
    const ordersQuery = adminDb.collection('repairOrders').where('userId', '==', customerId).orderBy('createdAt', 'desc');
    
    const orderSnapshot = await ordersQuery.get();

    const orders = orderSnapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: (data.createdAt as FirebaseFirestore.Timestamp).toDate(),
            updatedAt: (data.updatedAt as FirebaseFirestore.Timestamp).toDate(),
        } as RepairOrder;
    });

    return orders;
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

export const getUserRole = async (uid: string): Promise<User | null> => {
    if (!adminDb) return null;
    try {
        const userDoc = await adminDb.collection('users').doc(uid).get();
        if (userDoc.exists) {
            return { uid: userDoc.id, ...userDoc.data() } as User;
        }
        return null;
    } catch (error) {
        console.error("Error fetching user role from server:", error);
        return null;
    }
}

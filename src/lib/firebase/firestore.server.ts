
import { db as adminDb } from './server-config';
import type { Service, Order, User, Activity, LedgerEntry } from '@/types';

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

export const getSiteFooterConfig = async (): Promise<string> => {
    if (!adminDb) return '';
    try {
        const footerDoc = await adminDb.collection('siteConfig').doc('footer').get();
        if (footerDoc.exists) {
            return footerDoc.data()?.html || '';
        }
        // Return a default value if the document doesn't exist
        return `
          <div class="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div class="md:col-span-1">
                <h4 class="text-2xl font-serif font-bold text-white mb-4">
                  GalaxyUnlock
                </h4>
                <p class="max-w-md text-sm text-gray-400">Your one-stop solution for all software & hardware needs. We are committed to providing top-notch service and 100% customer satisfaction.</p>
              </div>
              <div>
                <h4 class="font-semibold text-white mb-4">Contact</h4>
                <ul class="space-y-2 text-sm text-gray-400">
                    <li><a href="mailto:4ucare@outlook.com" class="hover:text-white transition-colors">4ucare@outlook.com</a></li>
                    <li><span>WhatsApp: +91 89999 03240</span></li>
                    <li><span>Address: 4u mobile kanjikode palakkad</span></li>
                    <li><span>Follow Us: @aravindachu2355</span></li>
                    <li><span>Hours: Mon-Sat: 9am - 7pm</span></li>
                </ul>
              </div>
              <div>
                <h4 class="font-semibold text-white mb-4">Legal</h4>
                  <ul class="space-y-2 text-sm">
                    <li><a href="/legal#terms" class="text-gray-400 hover:text-white transition-colors">Terms of Service</a></li>
                    <li><a href="/legal#privacy" class="text-gray-400 hover:text-white transition-colors">Privacy Policy</a></li>
                    <li><a href="/legal#legal" class="text-gray-400 hover:text-white transition-colors">Legal Notice</a></li>
                  </ul>
              </div>
          </div>
          <div class="border-t border-gray-700 pt-6 text-center text-sm text-gray-500">
              <p>
                &copy; 2024 GalaxyUnlock. All Rights Reserved.
              </p>
            </div>
        `;
    } catch (error) {
        console.error("Error fetching footer config:", error);
        return '';
    }
};

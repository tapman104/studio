
'use client';
import { doc, setDoc, getDoc, addDoc, updateDoc, deleteDoc, Timestamp, collection, getDocs, where, query, serverTimestamp, orderBy, limit } from 'firebase/firestore';
import { db, auth } from './config';
import { updateProfile } from 'firebase/auth';
import type { Service, Order, User, SiteConfig, Activity, RepairOrder } from '@/types';
import { errorEmitter } from './error-emitter';
import { FirestorePermissionError } from './errors';

type LogActivityData = {
    action: Activity['action'];
    status: Activity['status'];
    details?: Activity['details'];
}

export const logActivity = (data: LogActivityData) => {
    const user = auth.currentUser;
    if (!user) return; // Don't log if user is not signed in

    const activityCollection = collection(db, 'activity');
    const activityData = {
        userId: user.uid,
        user: user.email,
        timestamp: serverTimestamp(),
        ipAddress: null, // Cannot be reliably determined on the client
        ...data,
    };

    addDoc(activityCollection, activityData).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: activityCollection.path,
            operation: 'create',
            requestResourceData: activityData,
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError; // Re-throw the error
    });
};

// This function is called from the client (Signup/Login forms)
export const createUserInFirestore = async (uid: string, email: string | null, name: string | null) => {
    const userDocRef = doc(db, 'users', uid);

    try {
        const userDoc = await getDoc(userDocRef);

        if (!userDoc.exists()) {
            // Document doesn't exist, create it with a default role
            const userData: Partial<User> = {
                uid,
                email,
                displayName: name,
                role: 'customer', // Default role
                disabled: false,
            };
            
            // Use setDoc without merge to create the new document
            await setDoc(userDocRef, userData);
            logActivity({ action: 'user-signup', status: 'success', details: { uid, email: email || 'N/A' } });

        } else {
            // Document exists, only update non-sensitive info if needed, but preserve the role
            const existingData = userDoc.data();
            const updateData: { displayName?: string | null } = {};

            // Only update the name if it's different or wasn't set before
            if (name && existingData.displayName !== name) {
                updateData.displayName = name;
            }

            if (Object.keys(updateData).length > 0) {
                await updateDoc(userDocRef, updateData);
            }
        }
    } catch (error) {
        // Let the calling function handle UI feedback (toasts, etc.)
        console.error("Error in createUserInFirestore:", error);
        logActivity({ action: 'user-signup', status: 'failure', details: { error: (error as Error).message } });
        // Re-throw the original error so it can be caught and handled by the UI
        throw error;
    }
};

// This function is called from the client (ProtectedRoute)
export const getUserRole = async (uid: string): Promise<User | null> => {
    const userDocRef = doc(db, 'users', uid);
    try {
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
            return userDoc.data() as User;
        }
        return null;
    } catch (error: any) {
        if (error.code === 'permission-denied') {
            const permissionError = new FirestorePermissionError({
                path: userDocRef.path,
                operation: 'get',
            });
            errorEmitter.emit('permission-error', permissionError);
        }
        console.error("Error getting user role: ", error);
        return null;
    }
};

export const updateUserProfile = (uid: string, profileData: Partial<User>) => {
    const authUser = auth.currentUser;
    if (!authUser || authUser.uid !== uid) {
      throw new Error("You can only update your own profile.");
    }
  
    // Update Firebase Auth profile if name or photoURL are changed
    if (profileData.displayName || profileData.photoURL) {
      updateProfile(authUser, { 
        displayName: profileData.displayName,
        photoURL: profileData.photoURL
      });
    }
  
    // Update Firestore document
    const userDocRef = doc(db, 'users', uid);
    setDoc(userDocRef, profileData, { merge: true }).catch(serverError => {
      const permissionError = new FirestorePermissionError({
        path: userDocRef.path,
        operation: 'update',
        requestResourceData: profileData,
      });
      errorEmitter.emit('permission-error', permissionError);
       throw serverError;
    });
    logActivity({ action: 'user-profile-update', status: 'success', details: { updatedFields: Object.keys(profileData) }});
};

export const getServices = async (): Promise<Service[]> => {
    const servicesCol = collection(db, 'services');
    const serviceSnapshot = await getDocs(query(servicesCol, orderBy('createdAt', 'desc')));
    return serviceSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Service));
};


// This function is called from the client
export const addService = (service: Omit<Service, 'id' | 'createdAt'>) => {
    const servicesCollection = collection(db, 'services');
    const data = {
        ...service,
        createdAt: serverTimestamp(),
    }
    addDoc(servicesCollection, data).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: servicesCollection.path,
            operation: 'create',
            requestResourceData: data,
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });
    logActivity({ action: 'service-create', status: 'success', details: { name: service.name } });
};

// This function is called from the client
export const updateService = (id: string, service: Partial<Service>) => {
    const serviceDoc = doc(db, 'services', id);
    updateDoc(serviceDoc, service).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: serviceDoc.path,
            operation: 'update',
            requestResourceData: service,
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });
    logActivity({ action: 'service-update', status: 'success', details: { serviceId: id, changes: Object.keys(service) } });
};

// This function is called from the client
export const deleteService = (id: string) => {
    const serviceDoc = doc(db, 'services', id);
    deleteDoc(serviceDoc).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: serviceDoc.path,
            operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });
    logActivity({ action: 'service-delete', status: 'success', details: { serviceId: id } });
};

// This function is called from the client
export const createOrder = (order: Omit<Order, 'id' | 'createdAt'>) => {
    const ordersCollection = collection(db, 'orders');
    const orderData = {
        ...order,
        createdAt: Timestamp.now(),
        status: 'Pending',
    };
    addDoc(ordersCollection, orderData).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: ordersCollection.path,
            operation: 'create',
            requestResourceData: orderData,
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });
    logActivity({ action: 'order-create', status: 'success', details: { serviceId: order.serviceId } });
};

export const getOrders = async (options?: { active?: boolean }): Promise<RepairOrder[]> => {
    const ordersCol = collection(db, 'repairOrders');
    let q = query(ordersCol);

    if (options?.active) {
        q = query(q, where('status', 'not-in', ['completed', 'cancelled']));
    }

    q = query(q, orderBy('createdAt', 'desc'));
    
    const orderSnapshot = await getDocs(q);
    
    return orderSnapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            // Ensure Timestamps are converted to Dates for client-side use
            createdAt: (data.createdAt as Timestamp)?.toDate(),
            updatedAt: (data.updatedAt as Timestamp)?.toDate(),
        } as RepairOrder;
    });
};


// This function is called from the client
export const updateRepairOrder = (id: string, data: Partial<RepairOrder>) => {
    const orderDoc = doc(db, 'repairOrders', id);
    const updateData = { ...data, updatedAt: serverTimestamp() };
    return updateDoc(orderDoc, updateData).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: orderDoc.path,
            operation: 'update',
            requestResourceData: updateData,
        });
        errorEmitter.emit('permission-error', permissionError);
        logActivity({ action: 'order-status-update', status: 'failure', details: { orderId: id, changes: Object.keys(data), error: serverError.message } });
        throw serverError;
    }).then(() => {
        logActivity({ action: 'order-status-update', status: 'success', details: { orderId: id, changes: Object.keys(data) } });
    });
};

// This function is called from the client
export const updateUserRole = (uid: string, newRole: User['role']) => {
    if (!newRole) return Promise.reject("New role cannot be empty.");
    const userDoc = doc(db, 'users', uid);
    return updateDoc(userDoc, { role: newRole }).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: userDoc.path,
            operation: 'update',
            requestResourceData: { role: newRole },
        });
        errorEmitter.emit('permission-error', permissionError);
        logActivity({ action: 'admin-user-role-change', status: 'failure', details: { targetUid: uid, newRole: newRole, error: serverError.message } });
        throw serverError;
    }).then(() => {
        logActivity({ action: 'admin-user-role-change', status: 'success', details: { targetUid: uid, newRole: newRole } });
    });
};

// This function is called from the client to trigger server-side user status change
export const setUserDisabledStatus = (uid: string, disabled: boolean) => {
    const userDoc = doc(db, 'users', uid);
    return updateDoc(userDoc, { disabled }).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: userDoc.path,
            operation: 'update',
            requestResourceData: { disabled },
        });
        errorEmitter.emit('permission-error', permissionError);
        logActivity({ action: 'admin-user-status-change', status: 'failure', details: { targetUid: uid, disabled: disabled, error: serverError.message } });
        throw serverError;
    }).then(() => {
        logActivity({ action: 'admin-user-status-change', status: 'success', details: { targetUid: uid, disabled: disabled } });
    });
};

export const getCustomerOrders = async (customerId: string): Promise<RepairOrder[]> => {
    // **FIX**: The primary guard. Do not proceed if customerId is falsy.
    if (!customerId) {
        console.warn("getCustomerOrders called without a customerId. Returning empty array.");
        return [];
    }

    const ordersQuery = query(
        collection(db, 'repairOrders'), 
        where('userId', '==', customerId)
    );
    
    try {
        const orderSnapshot = await getDocs(ordersQuery);
        const orders = orderSnapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                createdAt: (data.createdAt as Timestamp)?.toDate(),
                updatedAt: (data.updatedAt as Timestamp)?.toDate(),
            } as RepairOrder;
        });
        // Sort on the client to avoid needing a composite index for now
        return orders.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    } catch (error: any) {
        if (error.code === 'permission-denied' || error.code === 'failed-precondition') {
            const permissionError = new FirestorePermissionError({
                path: `repairOrders where userId == ${customerId}`,
                operation: 'list',
            });
            errorEmitter.emit('permission-error', permissionError);
            console.error("getCustomerOrders failed due to permissions. Ensure security rules and indexes are correct.", error);
        } else {
            console.error("An unexpected error occurred in getCustomerOrders:", error);
        }
        // Return an empty array on any error to prevent app crashes.
        return [];
    }
};

export const getActivityLogs = async (limitCount = 25): Promise<Activity[]> => {
    const activityCol = query(collection(db, 'activity'), orderBy('timestamp', 'desc'), limit(limitCount));
    const activitySnapshot = await getDocs(activityCol);
    return activitySnapshot.docs.map(doc => {
        const data = doc.data();
        const timestamp = (data.timestamp as Timestamp)?.toDate();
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
    
    try {
        const contentDoc = await getDoc(doc(db, 'siteConfig', 'content'));
        if (contentDoc.exists()) {
            return { ...defaultConfig, ...contentDoc.data() };
        }
        return defaultConfig;
    } catch (error) {
        console.error("Error fetching site content config:", error);
        return defaultConfig;
    }
};


// Functions for User Debug Tool
export const checkUserInAuth = async (uid: string): Promise<any> => {
    // This is a placeholder. In a real app, you'd call a Cloud Function
    // that uses the Admin SDK to get the user record from Firebase Auth.
    // We cannot access Firebase Auth users directly from the client SDK.
    // For this demo, we'll just simulate a check.
    // We will assume that if a firestore doc exists, auth user must exist.
    const firestoreUser = await checkUserInFirestore(uid);
    if (firestoreUser) {
        return {
            uid: firestoreUser.uid,
            email: firestoreUser.email,
            displayName: firestoreUser.displayName,
            disabled: firestoreUser.disabled,
            message: "Mock Auth Data: In a real app, this would be a server call to get full Auth details."
        };
    }
    // A more realistic simulation might be to try to fetch a custom token which would fail for non-existent user
    return {
      uid: uid,
      error: "Cannot verify user in Authentication from client. This check requires a server-side implementation (e.g., a Cloud Function)."
    };
};

export const checkUserInFirestore = async (uid: string): Promise<User | null> => {
    try {
        const userDocRef = doc(db, 'users', uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
            return userDoc.data() as User;
        }
        return null;
    } catch (error) {
        console.error("Error checking user in Firestore: ", error);
        throw error;
    }
};

export const createMissingUserDoc = (uid: string, email: string | null, name: string | null) => {
    const userDocRef = doc(db, 'users', uid);
    const userData = {
        uid,
        email: email || `unknown-${uid}@example.com`,
        displayName: name || "Unknown Name",
        role: 'customer',
        disabled: false,
    };
    
    setDoc(userDocRef, userData).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: userDocRef.path,
            operation: 'create',
            requestResourceData: userData,
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });
    logActivity({ action: 'admin-create-user-doc', status: 'success', details: { createdUid: uid } });
}

export const updateSiteContentConfig = async (data: SiteConfig) => {
    const contentDocRef = doc(db, 'siteConfig', 'content');
    const updateData = {
        ...data,
        updatedAt: serverTimestamp(),
    }
    return setDoc(contentDocRef, updateData, { merge: true }).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: contentDocRef.path,
            operation: 'update',
            requestResourceData: updateData,
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });
};

// New Repair Order Workflow Functions
export const createRepairOrder = (orderData: Partial<Omit<RepairOrder, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'paymentStatus'>>) => {
    const repairOrdersCollection = collection(db, 'repairOrders');
    const newOrder = {
        ...orderData,
        status: 'pending',
        paymentStatus: 'unpaid',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    };

    return addDoc(repairOrdersCollection, newOrder).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: repairOrdersCollection.path,
            operation: 'create',
            requestResourceData: newOrder,
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });
};

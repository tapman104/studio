
'use client';
import { doc, setDoc, getDoc, addDoc, updateDoc, deleteDoc, Timestamp, collection, getDocs, where, query } from 'firebase/firestore';
import { db, functions, auth } from './config';
import { updateProfile } from 'firebase/auth';
import type { Service, Order, User, LedgerEntry } from '@/types';
import { errorEmitter } from './error-emitter';
import { FirestorePermissionError } from './errors';
import { httpsCallable } from 'firebase/functions';
import { SiteConfig, siteConfig as defaultConfig } from '@/lib/site-config';

// Helper function to call the logActivity Cloud Function
const logActivity = httpsCallable(functions, 'logActivity');

// This function is called from the client (Signup/Login forms)
export const createUserInFirestore = async (uid: string, email: string | null, name: string | null) => {
    const userDocRef = doc(db, 'users', uid);

    const userDoc = await getDoc(userDocRef);

    if (!userDoc.exists()) {
        // Document doesn't exist, create it with a default role
        const userData: Partial<User> = {
            uid,
            email,
            name,
            role: 'customer', // Default role
            disabled: false,
            };
        
        // Use setDoc without merge to create the new document
        setDoc(userDocRef, userData).catch(serverError => {
            const permissionError = new FirestorePermissionError({
                path: userDocRef.path,
                operation: 'create',
                requestResourceData: userData,
            });
            errorEmitter.emit('permission-error', permissionError);
            throw serverError; // re-throw to stop execution
        });
        
        // Log activity after successful creation
        await logActivity({ action: 'User Registration', status: 'success', description: `New user signed up: ${email}` });

    } else {
        // Document exists, only update non-sensitive info if needed, but preserve the role
        const existingData = userDoc.data();
        const updateData: { name?: string | null } = {};

        // Only update the name if it's different or wasn't set before
        if (name && existingData.name !== name) {
            updateData.name = name;
        }

        if (Object.keys(updateData).length > 0) {
                updateDoc(userDocRef, updateData).catch(serverError => {
                const permissionError = new FirestorePermissionError({
                    path: userDocRef.path,
                    operation: 'update',
                    requestResourceData: updateData,
                });
                errorEmitter.emit('permission-error', permissionError);
            });
        }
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

export const updateUserProfile = async (uid: string, profileData: Partial<User>) => {
    const authUser = auth.currentUser;
    if (!authUser || authUser.uid !== uid) {
      throw new Error("You can only update your own profile.");
    }
  
    // Update Firebase Auth profile if name or photoURL are changed
    if (profileData.displayName || profileData.photoURL) {
      await updateProfile(authUser, { 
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

    await logActivity({ action: 'Profile Update', status: 'success', description: `User ${authUser.email} updated their profile.` });
};

// This function is called from the client
export const addService = (service: Omit<Service, 'id'>) => {
    const servicesCollection = collection(db, 'services');
    addDoc(servicesCollection, service).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: servicesCollection.path,
            operation: 'create',
            requestResourceData: service,
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });
    logActivity({ action: 'Service Added', status: 'success', description: `New service created: ${service.name}` });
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
    logActivity({ action: 'Service Updated', status: 'success', description: `Service updated: ${service.name || id}` });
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
    logActivity({ action: 'Service Deleted', status: 'success', description: `Service deleted: ${id}` });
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
    logActivity({ action: 'Order Created', status: 'success', description: `New order created by customer ${order.customerId}` });
};

// This function is called from the client
export const updateOrderStatus = (id: string, newStatus: Order['status'], oldStatus: Order['status']) => {
    const orderDoc = doc(db, 'orders', id);
    updateDoc(orderDoc, { status: newStatus }).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: orderDoc.path,
            operation: 'update',
            requestResourceData: { status: newStatus },
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });
    logActivity({ action: 'Order Status Updated', status: 'success', description: `Order #${id} status changed from '${oldStatus}' to '${newStatus}'.` });
};

// This function is called from the client
export const updateUserRole = (uid: string, role: User['role']) => {
    const userDoc = doc(db, 'users', uid);
    updateDoc(userDoc, { role }).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: userDoc.path,
            operation: 'update',
            requestResourceData: { role },
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });
    logActivity({ action: 'User Role Updated', status: 'success', description: `User ${uid} role changed to ${role}` });
};

// This function is called from the client to trigger server-side user status change
export const setUserDisabledStatus = (uid: string, disabled: boolean) => {
    const userDoc = doc(db, 'users', uid);
    updateDoc(userDoc, { disabled }).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: userDoc.path,
            operation: 'update',
            requestResourceData: { disabled },
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });
    const action = disabled ? 'User Disabled' : 'User Enabled';
    logActivity({ action, status: 'success', description: `User ${uid} was ${disabled ? 'disabled' : 'enabled'}` });
};

export const getCustomerOrders = async (customerId: string): Promise<Order[]> => {
    const ordersQuery = query(collection(db, 'orders'), where('customerId', '==', customerId));
    
    try {
        const servicesSnapshot = await getDocs(collection(db, 'services'));
        const orderSnapshot = await getDocs(ordersQuery);

        const serviceMap = Object.fromEntries(servicesSnapshot.docs.map(s => [s.id, s.data().name]));

        const orders = orderSnapshot.docs.map(doc => {
            const data = doc.data();
            const createdAt = (data.createdAt as Timestamp).toDate();
            return {
                id: doc.id,
                ...data,
                serviceName: serviceMap[data.serviceId] || 'Unknown Service',
                createdAt: createdAt,
            } as Order;
        });

        return orders.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    } catch (error: any) {
        if (error.code === 'permission-denied') {
            const permissionError = new FirestorePermissionError({
                path: 'orders',
                operation: 'list',
            });
            errorEmitter.emit('permission-error', permissionError);
        }
        // Return an empty array on error to prevent crashes
        return [];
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
            displayName: firestoreUser.name,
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
        name: name || "Unknown Name",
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

    logActivity({ action: 'User Doc Created', status: 'success', description: `Missing Firestore doc created for user ${uid}` });
}

export const addLedgerEntry = (entry: Omit<LedgerEntry, 'id' | 'date'>) => {
    const ledgerCollection = collection(db, 'ledger');
    const ledgerData = {
        ...entry,
        date: Timestamp.now(),
    };
    addDoc(ledgerCollection, ledgerData).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: ledgerCollection.path,
            operation: 'create',
            requestResourceData: ledgerData,
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });
    logActivity({ action: 'Ledger Entry Added', status: 'success', description: `New ledger entry: ${entry.description}` });
};

// Site Config Functions
export const getSiteConfig = async (): Promise<SiteConfig> => {
    const configDocRef = doc(db, 'config', 'site');
    try {
        const docSnap = await getDoc(configDocRef);
        if (docSnap.exists()) {
            // This is a deep merge to ensure new properties from default config are added
            const dbConfig = docSnap.data();
            return {
                ...defaultConfig,
                ...dbConfig,
                general: { ...defaultConfig.general, ...dbConfig.general },
                homepage: { ...defaultConfig.homepage, ...dbConfig.homepage, 
                    hero: { ...defaultConfig.homepage.hero, ...dbConfig.homepage.hero },
                    features: { ...defaultConfig.homepage.features, ...dbConfig.homepage.features },
                    services: { ...defaultConfig.homepage.services, ...dbConfig.homepage.services },
                    requestRepair: { ...defaultConfig.homepage.requestRepair, ...dbConfig.homepage.requestRepair },
                },
                contact: { ...defaultConfig.contact, ...dbConfig.contact },
                footer: { ...defaultConfig.footer, ...dbConfig.footer },
                legal: { ...defaultConfig.legal, ...dbConfig.legal },
            };
        }
        // If it doesn't exist, create it in Firestore with default values
        await setDoc(configDocRef, defaultConfig);
        return defaultConfig;
    } catch (error: any) {
        if (error.code === 'permission-denied') {
            const permissionError = new FirestorePermissionError({
                path: configDocRef.path,
                operation: 'get',
            });
            errorEmitter.emit('permission-error', permissionError);
        }
        console.error("Error getting site config, returning default.", error);
        return defaultConfig;
    }
};

export const saveSiteConfig = (config: SiteConfig): Promise<void> => {
    const configDocRef = doc(db, 'config', 'site');
    return setDoc(configDocRef, config, { merge: true })
        .catch(serverError => {
            const permissionError = new FirestorePermissionError({
                path: configDocRef.path,
                operation: 'update',
                requestResourceData: config,
            });
            errorEmitter.emit('permission-error', permissionError);
            throw serverError; // Re-throw the error to be caught by the calling function
        });
};

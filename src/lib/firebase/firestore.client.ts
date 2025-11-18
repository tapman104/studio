
'use client';
import { doc, setDoc, getDoc, addDoc, updateDoc, deleteDoc, Timestamp, collection, getDocs, where, query, serverTimestamp } from 'firebase/firestore';
import { db, auth } from './config';
import { updateProfile } from 'firebase/auth';
import type { Service, Order, User, LedgerEntry, SiteConfig, Activity, Account } from '@/types';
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
                name,
                role: 'customer', // Default role
                disabled: false,
            };
            
            // Use setDoc without merge to create the new document
            await setDoc(userDocRef, userData);
            logActivity({ action: 'user-signup', status: 'success', details: { uid, email: email || 'N/A' } });

        } else {
            // Document exists, only update non-sensitive info if needed, but preserve the role
            const existingData = userDoc.data();
            const updateData: { name?: string | null } = {};

            // Only update the name if it's different or wasn't set before
            if (name && existingData.name !== name) {
                updateData.name = name;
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
    logActivity({ action: 'order-status-update', status: 'success', details: { orderId: id, from: oldStatus, to: newStatus } });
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
    logActivity({ action: 'admin-user-role-change', status: 'success', details: { targetUid: uid, newRole: role } });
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
    logActivity({ action: 'admin-user-status-change', status: 'success', details: { targetUid: uid, disabled: disabled } });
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


// --- ACCOUNTING SYSTEM ---

// ACCOUNTS
export const addAccount = async (staffId: string, data: Omit<Account, 'id' | 'createdAt' | 'updatedAt'>) => {
    const user = auth.currentUser;
    if (!user) throw new Error("Authentication required.");
    const accountsColRef = collection(db, `staff/${staffId}/finance/accounts`);
    const accountData = {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    };
    return addDoc(accountsColRef, accountData).catch(serverError => {
        const permissionError = new FirestorePermissionError({ path: accountsColRef.path, operation: 'create', requestResourceData: accountData });
        errorEmitter.emit('permission-error', permissionError); throw serverError;
    });
}

export const updateAccount = async (staffId: string, accountId: string, data: Partial<Omit<Account, 'id'>>) => {
    const user = auth.currentUser;
    if (!user) throw new Error("Authentication required.");
    const accountDocRef = doc(db, `staff/${staffId}/finance/accounts`, accountId);
    const accountData = {
        ...data,
        updatedAt: serverTimestamp(),
    };
    return updateDoc(accountDocRef, accountData).catch(serverError => {
        const permissionError = new FirestorePermissionError({ path: accountDocRef.path, operation: 'update', requestResourceData: accountData });
        errorEmitter.emit('permission-error', permissionError); throw serverError;
    });
}

export const deleteAccount = async (staffId: string, accountId: string) => {
    const user = auth.currentUser;
    if (!user) throw new Error("Authentication required.");
    const accountDocRef = doc(db, `staff/${staffId}/finance/accounts`, accountId);
    return deleteDoc(accountDocRef).catch(serverError => {
        const permissionError = new FirestorePermissionError({ path: accountDocRef.path, operation: 'delete' });
        errorEmitter.emit('permission-error', permissionError); throw serverError;
    });
}


// LEDGER
export const addLedgerEntry = async (staffId: string, data: Omit<LedgerEntry, 'id' | 'createdAt' | 'updatedAt' | 'isReversed' | 'userId'>) => {
    const user = auth.currentUser;
    if (!user) throw new Error("Authentication required.");
    const ledgerColRef = collection(db, `staff/${staffId}/finance/ledger`);
    const entryData = {
        ...data,
        isReversed: false,
        userId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    };
    return addDoc(ledgerColRef, entryData).catch(serverError => {
        const permissionError = new FirestorePermissionError({ path: ledgerColRef.path, operation: 'create', requestResourceData: entryData });
        errorEmitter.emit('permission-error', permissionError); throw serverError;
    });
}

export const updateLedgerEntry = async (staffId: string, entryId: string, data: Partial<Omit<LedgerEntry, 'id'>>) => {
     const user = auth.currentUser;
    if (!user) throw new Error("Authentication required.");
    const entryDocRef = doc(db, `staff/${staffId}/finance/ledger`, entryId);
    const entryData = {
        ...data,
        updatedAt: serverTimestamp(),
    };
    return updateDoc(entryDocRef, entryData).catch(serverError => {
        const permissionError = new FirestorePermissionError({ path: entryDocRef.path, operation: 'update', requestResourceData: entryData });
        errorEmitter.emit('permission-error', permissionError); throw serverError;
    });
}

export const deleteLedgerEntry = async (staffId: string, entryId: string) => {
    const user = auth.currentUser;
    if (!user) throw new Error("Authentication required.");
    const entryDocRef = doc(db, `staff/${staffId}/finance/ledger`, entryId);
    return deleteDoc(entryDocRef).catch(serverError => {
        const permissionError = new FirestorePermissionError({ path: entryDocRef.path, operation: 'delete' });
        errorEmitter.emit('permission-error', permissionError); throw serverError;
    });
}

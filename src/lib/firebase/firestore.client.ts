
'use client';
import { doc, setDoc, getDoc, addDoc, updateDoc, deleteDoc, Timestamp, collection, getDocs, where, query } from 'firebase/firestore';
import { db } from './config';
import type { Service, Order, User } from '@/types';

// This function is called from the client (Signup/Login forms)
export const createUserInFirestore = async (uid: string, email: string, name: string) => {
  try {
    const userDocRef = doc(db, 'users', uid);
    const userDoc = await getDoc(userDocRef);
    if (!userDoc.exists()) {
      await setDoc(userDocRef, {
        uid,
        email,
        name,
        role: 'customer', // Default role
        disabled: false,
      });
    } else {
        const userData = userDoc.data();
        if (userData.name !== name || userData.email !== email) {
            await setDoc(userDocRef, { name, email }, { merge: true });
        }
    }
  } catch (error) {
    console.error("Error creating or updating user in Firestore: ", error);
  }
};

// This function is called from the client (ProtectedRoute)
export const getUserRole = async (uid: string): Promise<{role: User['role'], disabled: boolean} | null> => {
  try {
    const userDocRef = doc(db, 'users', uid);
    const userDoc = await getDoc(userDocRef);
    if (userDoc.exists()) {
      const data = userDoc.data();
      return {
          role: data.role,
          disabled: data.disabled || false
      }
    }
    return null;
  } catch (error) {
    console.error("Error getting user role: ", error);
    return null;
  }
};

// This function is called from the client
export const addService = async (service: Omit<Service, 'id'>) => {
    return await addDoc(collection(db, 'services'), service);
};

// This function is called from the client
export const updateService = async (id: string, service: Partial<Service>) => {
    const serviceDoc = doc(db, 'services', id);
    return await updateDoc(serviceDoc, service);
};

// This function is called from the client
export const deleteService = async (id: string) => {
    const serviceDoc = doc(db, 'services', id);
    return await deleteDoc(serviceDoc);
};

// This function is called from the client
export const createOrder = async (order: Omit<Order, 'id' | 'createdAt'>) => {
    const orderData = {
        ...order,
        createdAt: Timestamp.now(),
        status: 'Pending',
    };
    return await addDoc(collection(db, 'orders'), orderData);
};

// This function is called from the client
export const updateOrderStatus = async (id: string, status: Order['status']) => {
    const orderDoc = doc(db, 'orders', id);
    return await updateDoc(orderDoc, { status });
};

// This function is called from the client
export const updateUserRole = async (uid: string, role: User['role']) => {
    const userDoc = doc(db, 'users', uid);
    return await updateDoc(userDoc, { role });
};

// This function is called from the client to trigger server-side user status change
export const setUserDisabledStatus = async (uid: string, disabled: boolean) => {
    const userDoc = doc(db, 'users', uid);
    return await updateDoc(userDoc, { disabled });
    // This is where you would call a Cloud Function or API route
    // to update the user's status in Firebase Auth.
    // For now, we just update the Firestore document.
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

export const createMissingUserDoc = async (uid: string, email: string | null, name: string | null) => {
    try {
        const userDocRef = doc(db, 'users', uid);
        const userDoc = await getDoc(userDocRef);
        if (!userDoc.exists()) {
            await setDoc(userDocRef, {
                uid,
                email: email || `unknown-${uid}@example.com`,
                name: name || "Unknown Name",
                role: 'customer',
                disabled: false,
            });
        }
    } catch (error) {
        console.error("Error creating missing user document in Firestore: ", error);
        throw error;
    }
}

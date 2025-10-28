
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
export const getUserRole = async (uid: string): Promise<string | null> => {
  try {
    const userDocRef = doc(db, 'users', uid);
    const userDoc = await getDoc(userDocRef);
    if (userDoc.exists()) {
      return userDoc.data().role;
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

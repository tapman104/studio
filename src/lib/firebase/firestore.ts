import { doc, setDoc, getDoc, collection, getDocs, addDoc, updateDoc, deleteDoc, query, where, Timestamp } from 'firebase/firestore';
import { db } from './config'; // Client-side db
import { db as adminDb } from './server-config'; // Server-side db (admin)
import type { Service, Order } from '@/types';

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

// Services CRUD - These are called from server components
export const getServices = async (): Promise<Service[]> => {
    const servicesCol = adminDb.collection('services');
    const serviceSnapshot = await servicesCol.get();
    return serviceSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Service));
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

// Orders CRUD
// This function is called from the client
export const createOrder = async (order: Omit<Order, 'id' | 'createdAt'>) => {
    const orderData = {
        ...order,
        createdAt: Timestamp.now(),
        status: 'Pending',
    };
    return await addDoc(collection(db, 'orders'), orderData);
};

// This function is called from server components
export const getOrders = async (): Promise<Order[]> => {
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
    // We use the adminDb here because this function is called from a server component
    // in `src/app/customer/page.tsx` initially, although it's a client component.
    // To be safe and performant, server-side fetching is preferred.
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

// This function is called from the client
export const updateOrderStatus = async (id: string, status: Order['status']) => {
    const orderDoc = doc(db, 'orders', id);
    return await updateDoc(orderDoc, { status });
};

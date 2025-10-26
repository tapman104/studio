import { doc, setDoc, getDoc, collection, getDocs, addDoc, updateDoc, deleteDoc, query, where, Timestamp } from 'firebase/firestore';
import { db } from './config';
import type { Service, Order } from '@/types';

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
        // If user exists, update name and email if they are different
        // This is useful for social logins where the name might change
        const userData = userDoc.data();
        if (userData.name !== name || userData.email !== email) {
            await setDoc(userDocRef, { name, email }, { merge: true });
        }
    }
  } catch (error) {
    console.error("Error creating or updating user in Firestore: ", error);
  }
};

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

// Services CRUD
export const getServices = async (): Promise<Service[]> => {
    const servicesCol = collection(db, 'services');
    const serviceSnapshot = await getDocs(servicesCol);
    return serviceSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Service));
};

export const addService = async (service: Omit<Service, 'id'>) => {
    return await addDoc(collection(db, 'services'), service);
};

export const updateService = async (id: string, service: Partial<Service>) => {
    const serviceDoc = doc(db, 'services', id);
    return await updateDoc(serviceDoc, service);
};

export const deleteService = async (id: string) => {
    const serviceDoc = doc(db, 'services', id);
    return await deleteDoc(serviceDoc);
};

// Orders CRUD
export const createOrder = async (order: Omit<Order, 'id' | 'createdAt'>) => {
    const orderData = {
        ...order,
        createdAt: Timestamp.now(),
        status: 'Pending',
    };
    return await addDoc(collection(db, 'orders'), orderData);
};

export const getOrders = async (): Promise<Order[]> => {
    const ordersCol = collection(db, 'orders');
    const orderSnapshot = await getDocs(ordersCol);
    const usersSnapshot = await getDocs(collection(db, 'users'));
    const users = Object.fromEntries(usersSnapshot.docs.map(doc => [doc.id, doc.data()]));
    
    const orders = orderSnapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            customerName: users[data.customerId]?.name || 'Unknown User',
            createdAt: (data.createdAt as Timestamp).toDate(),
        } as Order;
    });
    return orders.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
};

export const getCustomerOrders = async (customerId: string): Promise<Order[]> => {
    const ordersQuery = query(collection(db, 'orders'), where('customerId', '==', customerId));
    const orderSnapshot = await getDocs(ordersQuery);
    const services = await getServices();
    const serviceMap = Object.fromEntries(services.map(s => [s.id, s.name]));

    const orders = orderSnapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            serviceName: serviceMap[data.serviceId] || 'Unknown Service',
            createdAt: (data.createdAt as Timestamp).toDate(),
        } as Order;
    });

    return orders.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
};

export const updateOrderStatus = async (id: string, status: Order['status']) => {
    const orderDoc = doc(db, 'orders', id);
    return await updateDoc(orderDoc, { status });
};

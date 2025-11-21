'use client';

import { useState, useEffect } from 'react';
import { collection, onSnapshot, Query } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { User } from '@/types';
import { useAuth } from './use-auth';
import { errorEmitter } from '@/lib/firebase/error-emitter';
import { FirestorePermissionError } from '@/lib/firebase/errors';

export function useUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // If we are waiting for auth or the user has no role, do nothing.
    if (!currentUser || !currentUser.role) {
      setLoading(false);
      return;
    };

    // Only admins and staff should be able to fetch the full user list.
    if (currentUser.role !== 'admin' && currentUser.role !== 'staff') {
      setUsers([]);
      setLoading(false);
      return;
    }

    const usersColRef = collection(db, 'users');

    const unsubscribe = onSnapshot(usersColRef, 
      (snapshot) => {
        const usersData = snapshot.docs.map(doc => ({
          uid: doc.id,
          ...doc.data()
        } as User));
        setUsers(usersData);
        setLoading(false);
      },
      (error) => {
        const permissionError = new FirestorePermissionError({
          path: usersColRef.path,
          operation: 'list',
        });
        errorEmitter.emit('permission-error', permissionError);
        console.error("Error fetching users:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser]);

  return { users, setUsers, loading };
}

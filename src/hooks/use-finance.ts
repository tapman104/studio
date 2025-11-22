
'use client';
import { useState, useEffect, useMemo } from 'react';
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  where,
  Timestamp,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
  getDoc,
  getDocs,
  limit,
  startAfter,
  QueryDocumentSnapshot,
  DocumentData,
} from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { DailySummary, LedgerEntry, Transaction } from '@/types';
import { format, startOfDay, endOfDay } from 'date-fns';
import { errorEmitter } from '@/lib/firebase/error-emitter';
import { FirestorePermissionError } from '@/lib/firebase/errors';
import { normalizeToJSDate } from '@/lib/utils';

// Hook to get a single daily summary
export function useDailySummary(staffId: string | undefined, date: Date) {
  const [summary, setSummary] = useState<DailySummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!staffId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const dateStr = format(date, 'yyyy-MM-dd');
    const summaryDocRef = doc(db, 'staff', staffId, 'daily', dateStr);

    const unsubscribe = onSnapshot(summaryDocRef,
      (doc) => {
        if (doc.exists()) {
          const data = doc.data();
          const summaryDate = normalizeToJSDate(data.date);
          if (summaryDate) {
             setSummary({ 
                id: doc.id,
                ...data,
                date: summaryDate,
              } as DailySummary);
          }
        } else {
          setSummary(null);
        }
        setLoading(false);
      },
      (err) => {
        const permissionError = new FirestorePermissionError({ path: summaryDocRef.path, operation: 'get' });
        errorEmitter.emit('permission-error', permissionError);
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [staffId, date]);

  return { summary, loading, error };
}

// Hook to get ledger entries for a specific day
export function useLedger(staffId: string | undefined, date: Date) {
    const [entries, setEntries] = useState<LedgerEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);
  
    useEffect(() => {
      if (!staffId) {
        setLoading(false);
        return;
      }
      setLoading(true);
      const start = startOfDay(date);
      const end = endOfDay(date);
  
      const ledgerColRef = collection(db, 'staff', staffId, 'ledger');
      const q = query(
        ledgerColRef,
        where('date', '>=', start),
        where('date', '<=', end),
        orderBy('date', 'desc')
      );
  
      const unsubscribe = onSnapshot(q,
        (snapshot) => {
          const newEntries = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
          } as LedgerEntry));
          setEntries(newEntries);
          setLoading(false);
        },
        (err) => {
          const permissionError = new FirestorePermissionError({ path: ledgerColRef.path, operation: 'list' });
          errorEmitter.emit('permission-error', permissionError);
          setError(err);
          setLoading(false);
        }
      );
  
      return () => unsubscribe();
    }, [staffId, date]);
  
    return { entries, loading, error };
}

// Hook for ledger write actions
export function useLedgerActions(staffId: string) {
    const [loading, setLoading] = useState(false);

    const addEntry = async (entryData: Omit<LedgerEntry, 'id' | 'createdAt' | 'updatedAt' | 'recordedBy' | 'dayClosed'>) => {
        if (!staffId) return;
        setLoading(true);
        const ledgerColRef = collection(db, 'staff', staffId, 'ledger');
        const data = {
            ...entryData,
            recordedBy: staffId,
            dayClosed: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        };

        try {
            await addDoc(ledgerColRef, data);
        } catch (serverError) {
            const permissionError = new FirestorePermissionError({ path: ledgerColRef.path, operation: 'create', requestResourceData: data });
            errorEmitter.emit('permission-error', permissionError);
            throw serverError;
        } finally {
            setLoading(false);
        }
    };

    const updateEntry = async (entryId: string, entryData: Partial<Omit<LedgerEntry, 'id'>>) => {
        if (!staffId) return;
        setLoading(true);
        const entryDocRef = doc(db, 'staff', staffId, 'ledger', entryId);
        const data = {
            ...entryData,
            updatedAt: serverTimestamp(),
        };

        try {
            await updateDoc(entryDocRef, data);
        } catch (serverError) {
            const permissionError = new FirestorePermissionError({ path: entryDocRef.path, operation: 'update', requestResourceData: data });
            errorEmitter.emit('permission-error', permissionError);
            throw serverError;
        } finally {
            setLoading(false);
        }
    };
    
    const removeEntry = async (entryId: string) => {
        if (!staffId) return;
        setLoading(true);
        const entryDocRef = doc(db, 'staff', staffId, 'ledger', entryId);
        try {
            await deleteDoc(entryDocRef);
        } catch (serverError) {
             const permissionError = new FirestorePermissionError({ path: entryDocRef.path, operation: 'delete' });
            errorEmitter.emit('permission-error', permissionError);
            throw serverError;
        } finally {
            setLoading(false);
        }
    };

    const closeDay = async (date: Date, physicalClosingBalance: number) => {
        if (!staffId) return;
        setLoading(true);
        const dateStr = format(date, 'yyyy-MM-dd');
        const summaryDocRef = doc(db, 'staff', staffId, 'daily', dateStr);
        const ledgerColRef = collection(db, 'staff', staffId, 'ledger');

        try {
            const summaryDocSnapshot = await getDoc(summaryDocRef);
            if(!summaryDocSnapshot.exists()) throw new Error("Daily summary not found.");

            const summaryData = summaryDocSnapshot.data()
            const systemClosingBalance = summaryData.closingBalance;

            const batch = writeBatch(db);

            batch.update(summaryDocRef, { isClosed: true, updatedAt: serverTimestamp() });

            const start = startOfDay(date);
            const end = endOfDay(date);
            const q = query(ledgerColRef, where('date', '>=', start), where('date', '<=', end));
            const entriesSnapshot = await getDocs(q);
            entriesSnapshot.docs.forEach(doc => {
                batch.update(doc.ref, { dayClosed: true });
            });
            
            const discrepancy = physicalClosingBalance - systemClosingBalance;
            if (discrepancy !== 0) {
                const adjustmentEntry: Omit<LedgerEntry, 'id' | 'createdAt' | 'updatedAt'> = {
                    amount: Math.abs(discrepancy),
                    type: discrepancy > 0 ? 'profit' : 'expense',
                    category: 'Adjustment',
                    note: `Closing balance adjustment. System: ${systemClosingBalance}, Physical: ${physicalClosingBalance}`,
                    paymentType: 'offline',
                    paymentMethod: 'cash',
                    recordedBy: staffId,
                    date: Timestamp.fromDate(end),
                    dayClosed: true,
                    customerId: null,
                    supplierId: null,
                };
                const newEntryRef = doc(collection(db, 'staff', staffId, 'ledger'));
                batch.set(newEntryRef, adjustmentEntry);
            }

            await batch.commit();

        } finally {
            setLoading(false);
        }
    }
    
    return { addEntry, updateEntry, removeEntry, closeDay, loading };
}

// Hook to get transaction logs with pagination
export function useTransactions(staffId: string) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [lastVisible, setLastVisible] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const transactionsColRef = useMemo(() => collection(db, 'staff', staffId, 'transactions'), [staffId]);

  const fetchInitialTransactions = () => {
    setLoading(true);
    const q = query(transactionsColRef, orderBy('timestamp', 'desc'), limit(20));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newTransactions = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction));
      setTransactions(newTransactions);
      setLastVisible(snapshot.docs[snapshot.docs.length - 1]);
      setHasMore(snapshot.docs.length === 20);
      setLoading(false);
    }, (err) => {
      setError(err);
      setLoading(false);
      const permissionError = new FirestorePermissionError({ path: transactionsColRef.path, operation: 'list' });
      errorEmitter.emit('permission-error', permissionError);
    });
    return unsubscribe;
  };

  const fetchMoreTransactions = async () => {
    if (!lastVisible || !hasMore || loadingMore) return;

    setLoadingMore(true);
    const q = query(transactionsColRef, orderBy('timestamp', 'desc'), startAfter(lastVisible), limit(20));

    try {
      const snapshot = await getDocs(q);
      const newTransactions = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction));
      setTransactions(prev => [...prev, ...newTransactions]);
      setLastVisible(snapshot.docs[snapshot.docs.length - 1]);
      setHasMore(snapshot.docs.length === 20);
    } catch (err: any) {
      setError(err);
    } finally {
      setLoadingMore(false);
    }
  };
  
  useEffect(() => {
    if (!staffId) return;
    const unsubscribe = fetchInitialTransactions();
    return () => unsubscribe();
  }, [staffId]);

  return { transactions, loading, loadingMore, hasMore, error, fetchMoreTransactions };
}


'use client';
import { useState, useEffect } from 'react';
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
} from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { DailySummary, LedgerEntry } from '@/types';
import { format, startOfDay, endOfDay } from 'date-fns';
import { errorEmitter } from '@/lib/firebase/error-emitter';
import { FirestorePermissionError } from '@/lib/firebase/errors';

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
    const dateStr = format(date, 'yyyy-MM-dd');
    const summaryDocRef = doc(db, 'staff', staffId, 'daily', dateStr);

    const unsubscribe = onSnapshot(summaryDocRef,
      (doc) => {
        if (doc.exists()) {
          const data = doc.data() as Omit<DailySummary, 'id' | 'date'>;
          setSummary({ 
              id: doc.id,
              ...data,
              date: (data.date as Timestamp).toDate(),
            });
        } else {
          // You might want to create a default summary object here if it doesn't exist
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
            date: doc.data().date as Timestamp,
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
        setLoading(true);
        try {
            const ledgerColRef = collection(db, 'staff', staffId, 'ledger');
            await addDoc(ledgerColRef, {
                ...entryData,
                recordedBy: staffId,
                dayClosed: false,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            });
        } finally {
            setLoading(false);
        }
    };

    const updateEntry = async (entryId: string, entryData: Partial<LedgerEntry>) => {
        setLoading(true);
        try {
            const entryDocRef = doc(db, 'staff', staffId, 'ledger', entryId);
            await updateDoc(entryDocRef, {
                ...entryData,
                updatedAt: serverTimestamp(),
            });
        } finally {
            setLoading(false);
        }
    };
    
    const removeEntry = async (entryId: string) => {
        setLoading(true);
        try {
            const entryDocRef = doc(db, 'staff', staffId, 'ledger', entryId);
            await deleteDoc(entryDocRef);
        } finally {
            setLoading(false);
        }
    };

    const closeDay = async (date: Date, physicalClosingBalance: number) => {
        setLoading(true);
        const dateStr = format(date, 'yyyy-MM-dd');
        const summaryDocRef = doc(db, 'staff', staffId, 'daily', dateStr);
        const ledgerColRef = collection(db, 'staff', staffId, 'ledger');

        try {
            const summaryDoc = await doc(summaryDocRef).get();
            if(!summaryDoc.exists) throw new Error("Daily summary not found.");

            const systemClosingBalance = summaryDoc.data().closingBalance;

            const batch = writeBatch(db);

            // 1. Lock the daily summary
            batch.update(summaryDocRef, { isClosed: true, updatedAt: serverTimestamp() });

            // 2. Lock all ledger entries for the day
            const start = startOfDay(date);
            const end = endOfDay(date);
            const q = query(ledgerColRef, where('date', '>=', start), where('date', '<=', end));
            const entriesSnapshot = await getDocs(q);
            entriesSnapshot.docs.forEach(doc => {
                batch.update(doc.ref, { dayClosed: true });
            });
            
            // 3. If discrepancy, add an adjustment entry
            const discrepancy = physicalClosingBalance - systemClosingBalance;
            if (discrepancy !== 0) {
                const adjustmentEntry: Omit<LedgerEntry, 'id'> = {
                    amount: Math.abs(discrepancy),
                    type: discrepancy > 0 ? 'profit' : 'expense',
                    category: 'Adjustment',
                    note: `Closing balance adjustment. System: ${systemClosingBalance}, Physical: ${physicalClosingBalance}`,
                    paymentType: 'offline',
                    paymentMethod: 'cash',
                    recordedBy: staffId,
                    date: Timestamp.fromDate(end), // Record at the end of the day
                    dayClosed: true, // This entry is part of the closing, so it's locked
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp(),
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

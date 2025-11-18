'use client';

import { useState, useEffect } from 'react';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Account, LedgerEntry, Summary } from '@/types';
import { errorEmitter } from '@/lib/firebase/error-emitter';
import { FirestorePermissionError } from '@/lib/firebase/errors';

// Hook to get the chart of accounts
export function useAccounts(staffId?: string) {
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        if (!staffId) {
            setLoading(false);
            return;
        }
        setLoading(true);

        const accountsColRef = collection(db, `staff/${staffId}/accounts`);
        const q = query(accountsColRef, orderBy('name'));
        
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const accountsData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Account));
            setAccounts(accountsData);
            setLoading(false);
        }, (err) => {
            const permissionError = new FirestorePermissionError({
                path: accountsColRef.path,
                operation: 'list',
            });
            errorEmitter.emit('permission-error', permissionError);
            setError(err);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [staffId]);

    return { accounts, loading, error };
}


// Hook to get ledger entries
export function useLedger(staffId?: string) {
    const [entries, setEntries] = useState<LedgerEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        if (!staffId) {
            setLoading(false);
            return;
        }
        setLoading(true);

        const ledgerColRef = collection(db, `staff/${staffId}/ledger`);
        const q = query(ledgerColRef, orderBy('date', 'desc'));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const ledgerData = snapshot.docs.map(doc => {
                const data = doc.data();
                return {
                    id: doc.id,
                    ...data,
                    // Ensure date fields are correctly transformed
                    date: (data.date as any)?.toDate ? (data.date as any).toDate().toISOString() : data.date,
                    createdAt: (data.createdAt as any)?.toDate(),
                    updatedAt: (data.updatedAt as any)?.toDate(),
                } as LedgerEntry;
            });
            setEntries(ledgerData);
            setLoading(false);
        }, (err) => {
             const permissionError = new FirestorePermissionError({
                path: ledgerColRef.path,
                operation: 'list',
            });
            errorEmitter.emit('permission-error', permissionError);
            setError(err);
            setLoading(false);
        });

        return () => unsubscribe();

    }, [staffId]);

    return { entries, loading, error };
}

// Hook to get financial summaries
export function useSummaries(staffId?: string) {
    const [summaries, setSummaries] = useState<Summary[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        if (!staffId) {
            setLoading(false);
            return;
        }
        setLoading(true);

        const summariesColRef = collection(db, `staff/${staffId}/summaries`);
        
        const unsubscribe = onSnapshot(summariesColRef, (snapshot) => {
            const summaryData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Summary));
            setSummaries(summaryData);
            setLoading(false);
        }, (err) => {
            const permissionError = new FirestorePermissionError({
                path: summariesColRef.path,
                operation: 'list',
            });
            errorEmitter.emit('permission-error', permissionError);
            setError(err);
            setLoading(false);
        });
        
        return () => unsubscribe();
    }, [staffId]);
    
    return { summaries, loading, error };
}
    
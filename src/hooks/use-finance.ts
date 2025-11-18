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

    useEffect(() => {
        if (!staffId) {
            setLoading(false);
            return;
        }

        const accountsColRef = collection(db, `staff/${staffId}/finance/accounts`);
        const q = query(accountsColRef, orderBy('name'));
        
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const accountsData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Account));
            setAccounts(accountsData);
            setLoading(false);
        }, (error) => {
            const permissionError = new FirestorePermissionError({
                path: accountsColRef.path,
                operation: 'list',
            });
            errorEmitter.emit('permission-error', permissionError);
            console.error("Error fetching accounts: ", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [staffId]);

    return { accounts, loading };
}


// Hook to get ledger entries
export function useLedger(staffId?: string) {
    const [entries, setEntries] = useState<LedgerEntry[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!staffId) {
            setLoading(false);
            return;
        }

        const ledgerColRef = collection(db, `staff/${staffId}/finance/ledger`);
        const q = query(ledgerColRef, orderBy('date', 'desc'));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const ledgerData = snapshot.docs.map(doc => {
                const data = doc.data();
                return {
                    id: doc.id,
                    ...data,
                    date: (data.date as any).toDate ? (data.date as any).toDate().toISOString() : data.date,
                    createdAt: (data.createdAt as any)?.toDate(),
                    updatedAt: (data.updatedAt as any)?.toDate(),
                } as LedgerEntry;
            });
            setEntries(ledgerData);
            setLoading(false);
        }, (error) => {
             const permissionError = new FirestorePermissionError({
                path: ledgerColRef.path,
                operation: 'list',
            });
            errorEmitter.emit('permission-error', permissionError);
            console.error("Error fetching ledger entries: ", error);
            setLoading(false);
        });

        return () => unsubscribe();

    }, [staffId]);

    return { entries, loading };
}

// Hook to get financial summaries
export function useSummaries(staffId?: string) {
    const [summaries, setSummaries] = useState<Summary[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!staffId) {
            setLoading(false);
            return;
        }

        const summariesColRef = collection(db, `staff/${staffId}/finance/summaries`);
        
        const unsubscribe = onSnapshot(summariesColRef, (snapshot) => {
            const summaryData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Summary));
            setSummaries(summaryData);
            setLoading(false);
        }, (error) => {
            const permissionError = new FirestorePermissionError({
                path: summariesColRef.path,
                operation: 'list',
            });
            errorEmitter.emit('permission-error', permissionError);
            console.error("Error fetching summaries: ", error);
            setLoading(false);
        });
        
        return () => unsubscribe();
    }, [staffId]);
    
    return { summaries, loading };
}

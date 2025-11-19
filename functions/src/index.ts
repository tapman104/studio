
import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { getWeek, getYear, getMonth, format } from "date-fns";
import type { LedgerEntry, DailySummary } from "../../src/types";

admin.initializeApp();
const db = admin.firestore();

// --- FINANCE SYSTEM FUNCTIONS ---

/**
 * Calculates the change in summary values based on a ledger entry.
 * @param {LedgerEntry} entry The ledger entry.
 * @param {number} multiplier 1 for additions, -1 for subtractions.
 * @return {Partial<DailySummary>} The delta to apply.
 */
function calculateDelta(entry: LedgerEntry, multiplier: number): Partial<DailySummary> {
    const amount = entry.amount * multiplier;
    const delta: Partial<DailySummary> = {
        profit: entry.type === 'profit' ? amount : 0,
        expense: entry.type === 'expense' ? amount : 0,
        onlineTotal: entry.paymentType === 'online' ? amount : 0,
        offlineTotal: entry.paymentType === 'offline' ? amount : 0,
        creditGiven: entry.paymentMethod === 'customer-credit' ? amount : 0,
        creditReceived: entry.paymentMethod === 'supplier-credit' ? amount : 0,
    };

    // Calculate cashier-specific breakdown
    const cashierKey = `cashierBreakdown.${entry.recordedBy}`;
    delta[cashierKey] = {
        profit: admin.firestore.FieldValue.increment(entry.type === 'profit' ? amount : 0),
        expense: admin.firestore.FieldValue.increment(entry.type === 'expense' ? amount : 0),
        online: admin.firestore.FieldValue.increment(entry.paymentType === 'online' ? amount : 0),
        offline: admin.firestore.FieldValue.increment(entry.paymentType === 'offline' ? amount : 0),
    };

    return delta;
}

/**
 * Applies deltas to a summary document.
 * @param {FirebaseFirestore.Transaction} transaction Firestore transaction.
 * @param {FirebaseFirestore.DocumentReference} docRef Reference to the summary doc.
 * @param {Partial<DailySummary>} delta The deltas to apply.
 */
async function applyDeltaToSummary(
    transaction: FirebaseFirestore.Transaction,
    docRef: FirebaseFirestore.DocumentReference,
    delta: Partial<DailySummary>
) {
    const doc = await transaction.get(docRef);
    const serverTimestamp = admin.firestore.FieldValue.serverTimestamp();

    if (!doc.exists) {
        // This case should be rare, handled by the nightly cron, but is a fallback.
        const newSummary = {
            ...delta,
            date: docRef.id, // e.g., '2024-01-01'
            isClosed: false,
            createdAt: serverTimestamp,
            updatedAt: serverTimestamp,
        };
        transaction.set(docRef, newSummary, { merge: true });
    } else {
        const updateData: { [key: string]: admin.firestore.FieldValue | any } = {
            updatedAt: serverTimestamp
        };
        for (const key in delta) {
            if (key === 'cashierBreakdown') {
                for (const staffId in delta.cashierBreakdown) {
                    const staffDelta = delta.cashierBreakdown[staffId];
                    for (const breakdownKey in staffDelta) {
                         // @ts-ignore
                        updateData[`cashierBreakdown.${staffId}.${breakdownKey}`] = staffDelta[breakdownKey];
                    }
                }
            } else if (key in delta) {
                 // @ts-ignore
                updateData[key] = admin.firestore.FieldValue.increment(delta[key] || 0);
            }
        }
        transaction.update(docRef, updateData);
    }
}

/**
 * Triggered on any write to a ledger entry. It calculates the financial impact
 * and updates the corresponding daily summary document.
 */
export const onLedgerEntryWrite = functions.firestore
    .document("/staff/{staffId}/ledger/{entryId}")
    .onWrite(async (change, context) => {
        const { staffId, entryId } = context.params;

        const before = change.before.data() as LedgerEntry | undefined;
        const after = change.after.data() as LedgerEntry | undefined;
        
        if (!before && !after) return null; // Should not happen

        const entryForDate = after || before;
        if (!entryForDate) return null;

        // Use format to ensure timezone consistency (YYYY-MM-DD)
        const dateStr = format(entryForDate.date.toDate(), 'yyyy-MM-dd');
        const dailySummaryRef = db.doc(`staff/${staffId}/daily/${dateStr}`);

        // Create immutable transaction log
        const transactionRef = db.collection(`staff/${staffId}/transactions`).doc();

        return db.runTransaction(async (transaction) => {
            let totalDelta: Partial<DailySummary> = {};

            if (after && !before) { // CREATE
                totalDelta = calculateDelta(after, 1);
                transaction.set(transactionRef, { operation: 'CREATE', originalLedgerId: entryId, data: after, timestamp: admin.firestore.FieldValue.serverTimestamp() });
            } else if (before && !after) { // DELETE
                totalDelta = calculateDelta(before, -1);
                transaction.set(transactionRef, { operation: 'DELETE', originalLedgerId: entryId, data: before, timestamp: admin.firestore.FieldValue.serverTimestamp() });
            } else if (before && after) { // UPDATE
                const deltaBefore = calculateDelta(before, -1);
                const deltaAfter = calculateDelta(after, 1);
                
                // Combine deltas
                totalDelta = {
                    profit: (deltaBefore.profit || 0) + (deltaAfter.profit || 0),
                    expense: (deltaBefore.expense || 0) + (deltaAfter.expense || 0),
                    onlineTotal: (deltaBefore.onlineTotal || 0) + (deltaAfter.onlineTotal || 0),
                    offlineTotal: (deltaBefore.offlineTotal || 0) + (deltaAfter.offlineTotal || 0),
                    creditGiven: (deltaBefore.creditGiven || 0) + (deltaAfter.creditGiven || 0),
                    creditReceived: (deltaBefore.creditReceived || 0) + (deltaAfter.creditReceived || 0),
                };
                
                // This part is tricky for cashier breakdown. We'll simplify by applying both.
                // A more complex solution would be needed for perfect cashier transfers.
                const combinedCashierDelta = {};
                // @ts-ignore
                if(deltaBefore.cashierBreakdown) Object.assign(combinedCashierDelta, deltaBefore.cashierBreakdown);
                // @ts-ignore
                if(deltaAfter.cashierBreakdown) Object.assign(combinedCashierDelta, deltaAfter.cashierBreakdown);
                
                // @ts-ignore
                totalDelta.cashierBreakdown = combinedCashierDelta;
                
                transaction.set(transactionRef, { operation: 'UPDATE', originalLedgerId: entryId, data: { before, after }, timestamp: admin.firestore.FieldValue.serverTimestamp() });
            }
            
            // Recalculate balances within the transaction
            const summaryDoc = await transaction.get(dailySummaryRef);
            let currentProfit = summaryDoc.data()?.profit || 0;
            let currentExpense = summaryDoc.data()?.expense || 0;

            const todaysBalance = (currentProfit + (totalDelta.profit || 0)) - (currentExpense + (totalDelta.expense || 0));
            // @ts-ignore
            totalDelta.todaysBalance = todaysBalance - (summaryDoc.data()?.todaysBalance || 0);

            let closingBalance = (summaryDoc.data()?.oldBalance || 0) + todaysBalance;
             // @ts-ignore
            totalDelta.closingBalance = closingBalance - (summaryDoc.data()?.closingBalance || 0);

            await applyDeltaToSummary(transaction, dailySummaryRef, totalDelta);
        });
    });


/**
 * Scheduled function to run daily, ensuring the next day's summary document exists.
 * This is crucial for calculating `oldBalance`.
 */
export const createNextDaySummary = functions.pubsub.schedule('0 0 * * *')
    .onRun(async (context) => {
        const staffCol = await db.collection('staff').get(); // Assuming you have a /staff collection
        const today = new Date();
        const yesterdayStr = format(new Date(today.setDate(today.getDate() - 1)), 'yyyy-MM-dd');
        const todayStr = format(new Date(today.setDate(today.getDate() + 1)), 'yyyy-MM-dd');

        for (const staffDoc of staffCol.docs) {
            const staffId = staffDoc.id;
            const yesterdaySummaryRef = db.doc(`staff/${staffId}/daily/${yesterdayStr}`);
            const todaySummaryRef = db.doc(`staff/${staffId}/daily/${todayStr}`);

            const [yesterdaySummary, todaySummary] = await Promise.all([
                yesterdaySummaryRef.get(),
                todaySummaryRef.get()
            ]);
            
            if (!todaySummary.exists) {
                const oldBalance = yesterdaySummary.exists() ? yesterdaySummary.data()?.closingBalance || 0 : 0;
                await todaySummaryRef.set({
                    date: admin.firestore.Timestamp.fromDate(new Date(todayStr)),
                    isClosed: false,
                    oldBalance: oldBalance,
                    closingBalance: oldBalance, // Initially closing = old
                    profit: 0,
                    expense: 0,
                    todaysBalance: 0,
                    onlineTotal: 0,
                    offlineTotal: 0,
                    creditReceived: 0,
                    creditGiven: 0,
                    cashierBreakdown: {},
                    createdAt: admin.firestore.FieldValue.serverTimestamp(),
                    updatedAt: admin.firestore.FieldValue.serverTimestamp()
                });
            }
        }
        return null;
    });

/**
* Aggregates a closed daily summary into weekly, monthly, and yearly summaries.
*/
export const onDayClose = functions.firestore
    .document("/staff/{staffId}/daily/{dailyId}")
    .onUpdate(async (change, context) => {
        const { staffId, dailyId } = context.params;
        const before = change.before.data() as DailySummary;
        const after = change.after.data() as DailySummary;

        // Trigger only when `isClosed` becomes true
        if (before.isClosed || !after.isClosed) {
            return null;
        }

        const date = new Date(dailyId);
        const weekId = `${getYear(date)}-${getWeek(date, { weekStartsOn: 1 })}`;
        const monthId = `${getYear(date)}-${getMonth(date) + 1}`;
        const yearId = `${getYear(date)}`;

        const weeklyRef = db.doc(`staff/${staffId}/weekly/${weekId}`);
        const monthlyRef = db.doc(`staff/${staffId}/monthly/${monthId}`);
        const yearlyRef = db.doc(`staff/${staffId}/yearly/${yearId}`);

        const delta = {
            profit: after.profit,
            expense: after.expense,
            netBalance: after.todaysBalance,
            onlineTotal: after.onlineTotal,
            offlineTotal: after.offlineTotal,
            creditReceived: after.creditReceived,
            creditGiven: after.creditGiven,
            closingBalance: after.closingBalance, // this will be overwritten but good for init
        };

        const transaction = db.runTransaction(async t => {
            // Apply delta to all aggregate levels
            await applyDeltaToSummary(t, weeklyRef, delta);
            await applyDeltaToSummary(t, monthlyRef, delta);
            await applyDeltaToSummary(t, yearlyRef, delta);
            
            // Set closing balance directly for aggregates
            t.update(weeklyRef, { closingBalance: after.closingBalance });
            t.update(monthlyRef, { closingBalance: after.closingBalance });
            t.update(yearlyRef, { closingBalance: after.closingBalance });
        });
        
        return transaction;
    });

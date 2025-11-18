import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { computeEntryImpact, multiplyImpact } from "./accounting";
import { getPeriodIdsForDate } from "../../src/lib/accounting-utils";
import type { LedgerEntry, Summary, SimpleDailySummary } from "../../src/types";
import { format, subDays } from 'date-fns';


admin.initializeApp();
const db = admin.firestore();

/**
 * Main trigger function that orchestrates updates for both advanced summaries
 * and simple daily summaries whenever a ledger entry is written (created, updated, or deleted).
 */
export const onLedgerEntryWrite = functions.firestore
    .document("/staff/{staffId}/ledger/{entryId}")
    .onWrite(async (change, context) => {
        const { staffId } = context.params;

        // Use a transaction to ensure all updates are atomic
        await db.runTransaction(async (transaction) => {
            const accountsSnapshot = await db.collection(`staff/${staffId}/accounts`).get();
            const accountTypes = new Map(accountsSnapshot.docs.map((doc) => [doc.id, doc.data().type]));

            const before = change.before.data() as LedgerEntry | undefined;
            const after = change.after.data() as LedgerEntry | undefined;

            // --- 1. Update Advanced Accounting Summaries ---
            const delta = calculateImpactDelta(before, after, accountTypes);
            const dateForUpdate = new Date((after?.date || before?.date)!);
            const allPeriodIds = Object.values(getPeriodIdsForDate(dateForUpdate));
            
            await applyDeltasToSummaries(transaction, staffId, allPeriodIds, delta);

            // --- 2. Update Simple Daily Summary ---
            await updateSimpleDailySummary(transaction, staffId, dateForUpdate, accountTypes);
            
            // If an entry date was changed, we also need to update the summary for the *old* date
            if (before && after && before.date !== after.date) {
                 await updateSimpleDailySummary(transaction, staffId, new Date(before.date), accountTypes);
            }
        });
    });

/**
 * Calculates the change in financial impact between two ledger entry states.
 * @param {LedgerEntry} before - The state of the entry before the change.
 * 'undefined' if the entry was created.
 * @param {LedgerEntry} after - The state of the entry after the change.
 * 'undefined' if the entry was deleted.
 * @param {Map<string, any>} accountTypes - Map of account IDs to their types.
 * @return {Partial<Summary>} The calculated delta.
 */
function calculateImpactDelta(
    before: LedgerEntry | undefined,
    after: LedgerEntry | undefined,
    accountTypes: Map<string, any>
): Partial<Summary> {
    const oldImpact = before ? computeEntryImpact(before, accountTypes) : {};
    const newImpact = after ? computeEntryImpact(after, accountTypes) : {};
    
    // If deleted, the delta is the negation of the old impact.
    if (!after) {
        return multiplyImpact(oldImpact, -1);
    }

    const delta: Partial<Summary> = {};
    const allKeys = new Set([...Object.keys(oldImpact), ...Object.keys(newImpact)]);
    allKeys.forEach((key) => {
        const beforeVal = (oldImpact as any)[key] ?? 0;
        const afterVal = (newImpact as any)[key] ?? 0;
        (delta as any)[key] = afterVal - beforeVal;
    });
    return delta;
}

/**
 * Applies deltas to advanced summary documents within a transaction.
 * @param {admin.firestore.Transaction} transaction The Firestore transaction.
 * @param {string} staffId The ID of the staff member.
 * @param {string[]} periodIds Array of summary document IDs.
 * @param {Summary} impact The deltas to apply.
 */
async function applyDeltasToSummaries(
    transaction: admin.firestore.Transaction,
    staffId: string,
    periodIds: string[],
    impact: Partial<Summary>,
) {
  const summaryRefs = periodIds.map((id) =>
    db.collection(`staff/${staffId}/summaries`).doc(id),
  );
  const summaryDocs = await transaction.getAll(...summaryRefs);

  const serverTimestamp = admin.firestore.FieldValue.serverTimestamp();

  for (let i = 0; i < summaryDocs.length; i++) {
    const doc = summaryDocs[i];
    const periodId = periodIds[i];

    if (!doc.exists) {
      const newSummary: Summary = {
        id: periodId,
        period: periodId.split("-").slice(1).join("-"),
        periodType: periodId.split("-")[0] as "daily" | "weekly" | "monthly" | "yearly",
        totalDebits: impact.totalDebits ?? 0,
        totalCredits: impact.totalCredits ?? 0,
        income: impact.income ?? 0,
        expense: impact.expense ?? 0,
        net: impact.net ?? 0,
        assets: impact.assets ?? 0,
        liabilities: impact.liabilities ?? 0,
        equity: impact.equity ?? 0,
        createdAt: serverTimestamp,
        updatedAt: serverTimestamp,
      };
      transaction.set(doc.ref, newSummary);
    } else {
      const updateData: { [key: string]: admin.firestore.FieldValue } = { updatedAt: serverTimestamp };
      for (const key in impact) {
        if (key in impact && (impact as any)[key] !== 0) {
          updateData[key] = admin.firestore.FieldValue.increment((impact as any)[key]);
        }
      }
      transaction.update(doc.ref, updateData);
    }
  }
}

/**
 * Recalculates and updates the SimpleDailySummary for a given date.
 * @param {admin.firestore.Transaction} transaction - The Firestore transaction.
 * @param {string} staffId - The ID of the staff member.
 * @param {Date} date - The date for which to update the summary.
 * @param {Map<string, any>} accountTypes - Map of account IDs to their types.
 */
async function updateSimpleDailySummary(
    transaction: admin.firestore.Transaction,
    staffId: string,
    date: Date,
    accountTypes: Map<string, any>
) {
    const dateStr = format(date, 'yyyy-MM-dd');
    const yesterdayStr = format(subDays(date, 1), 'yyyy-MM-dd');

    const dailySummaryRef = db.doc(`staff/${staffId}/finance/daily/${dateStr}`);
    const yesterdaySummaryRef = db.doc(`staff/${staffId}/finance/daily/${yesterdayStr}`);
    
    // Get yesterday's summary to find the opening balance
    const yesterdaySummaryDoc = await transaction.get(yesterdaySummaryRef);
    const oldBalance = (yesterdaySummaryDoc.data() as SimpleDailySummary)?.closingBalance ?? 0;

    // Get all ledger entries for the given day
    const ledgerQuery = db.collection(`staff/${staffId}/ledger`).where('date', '==', dateStr);
    const ledgerSnapshot = await transaction.get(ledgerQuery);
    
    let profit = 0;
    let expense = 0;

    ledgerSnapshot.docs.forEach(doc => {
        const entry = doc.data() as LedgerEntry;
        const creditAccountType = accountTypes.get(entry.creditAccountId);
        const debitAccountType = accountTypes.get(entry.debitAccountId);

        if (creditAccountType === 'Income') {
            profit += entry.amount;
        }
        if (debitAccountType === 'Expenses') {
            expense += entry.amount;
        }
    });

    const todaysBalance = profit - expense;
    const closingBalance = oldBalance + todaysBalance;
    
    const summaryData: SimpleDailySummary = {
        id: dateStr,
        oldBalance,
        profit,
        expense,
        todaysBalance,
        netBalance: closingBalance, // netBalance and closingBalance are the same in this simple model
        closingBalance,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    
    // Set the data, merging to preserve createdAt on subsequent updates
    transaction.set(dailySummaryRef, summaryData, { merge: true });
}

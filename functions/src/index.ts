
import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { computeEntryImpact, multiplyImpact } from "./accounting";
import { getPeriodIdsForDate } from "../../src/lib/accounting-utils";
import type { LedgerEntry, Summary } from "../../src/types";

admin.initializeApp();
const db = admin.firestore();

// --- ACCOUNTING FUNCTIONS ---

/**
 * Applies deltas to summary documents within a transaction.
 * @param {admin.firestore.Transaction} transaction The Firestore transaction.
 * @param {string} staffId The ID of the staff member.
 * @param {string[]} periodIds Array of summary document IDs.
 * @param {Summary} impact The deltas to apply.
 */
async function applyDeltasToAllPeriods(
    transaction: admin.firestore.Transaction,
    staffId: string,
    periodIds: string[],
    impact: Partial<Summary>,
) {
  const summaryRefs = periodIds.map((id) =>
    db.collection(`staff/${staffId}/finance/summaries`).doc(id),
  );
  const summaryDocs = await transaction.getAll(...summaryRefs);

  const serverTimestamp = admin.firestore.FieldValue.serverTimestamp();

  for (let i = 0; i < summaryDocs.length; i++) {
    const doc = summaryDocs[i];
    const periodId = periodIds[i];

    if (!doc.exists) {
      // If summary doc doesn't exist, create it with the impact.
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
      // If it exists, increment the values.
      const updateData: { [key: string]: admin.firestore.FieldValue } = {
        updatedAt: serverTimestamp,
      };
      for (const key in impact) {
        if (key in impact) {
          updateData[key] = admin.firestore.FieldValue.increment((impact as any)[key]);
        }
      }
      transaction.update(doc.ref, updateData);
    }
  }
}

/**
 * Trigger for when a new ledger entry is created.
 */
export const onLedgerEntryCreate = functions.firestore
    .document("/staff/{staffId}/finance/ledger/{entryId}")
    .onCreate(async (snap, context) => {
      const { staffId, entryId } = context.params;
      const ledgerEntry = snap.data() as LedgerEntry;

      const processedMarkerRef = db.doc(`staff/${staffId}/finance/processedLedger/entries/${entryId}`);

      // Run as a transaction to ensure idempotency.
      return db.runTransaction(async (transaction) => {
        const processedMarker = await transaction.get(processedMarkerRef);
        if (processedMarker.exists) {
          functions.logger.log(`Entry ${entryId} already processed.`);
          return; // Idempotency check
        }

        const accounts = await db.collection(`staff/${staffId}/finance/accounts`).get();
        const accountTypes = new Map(accounts.docs.map((doc) => [doc.id, doc.data().type]));

        const impact = computeEntryImpact(ledgerEntry, accountTypes);
        const periodIds = getPeriodIdsForDate(new Date(ledgerEntry.date));
        const allPeriodIds = Object.values(periodIds);

        await applyDeltasToAllPeriods(transaction, staffId, allPeriodIds, impact);

        // Mark this entry as processed.
        transaction.set(processedMarkerRef, { processedAt: admin.firestore.FieldValue.serverTimestamp() });
      });
    });

/**
 * Trigger for when a ledger entry is updated.
 */
export const onLedgerEntryUpdate = functions.firestore
    .document("/staff/{staffId}/finance/ledger/{entryId}")
    .onUpdate(async (change, context) => {
      const { staffId } = context.params;
      const before = change.before.data() as LedgerEntry;
      const after = change.after.data() as LedgerEntry;

      // Run as a transaction for atomicity.
      return db.runTransaction(async (transaction) => {
        const accounts = await db.collection(`staff/${staffId}/finance/accounts`).get();
        const accountTypes = new Map(accounts.docs.map((doc) => [doc.id, doc.data().type]));

        const oldImpact = computeEntryImpact(before, accountTypes);
        const newImpact = computeEntryImpact(after, accountTypes);

        // Calculate the delta (difference) between the new and old impact.
        const delta: Partial<Summary> = {};
        const allKeys = new Set([...Object.keys(oldImpact), ...Object.keys(newImpact)]);
        allKeys.forEach((key) => {
          const beforeVal = (oldImpact as any)[key] ?? 0;
          const afterVal = (newImpact as any)[key] ?? 0;
          (delta as any)[key] = afterVal - beforeVal;
        });

        const periodIds = getPeriodIdsForDate(new Date(after.date)); // Assume date doesn't change, or handle that too
        const allPeriodIds = Object.values(periodIds);

        await applyDeltasToAllPeriods(transaction, staffId, allPeriodIds, delta);

        transaction.update(change.after.ref, { updatedAt: admin.firestore.FieldValue.serverTimestamp() });
      });
    });


/**
 * Trigger for when a ledger entry is deleted.
 */
export const onLedgerEntryDelete = functions.firestore
    .document("/staff/{staffId}/finance/ledger/{entryId}")
    .onDelete(async (snap, context) => {
      const { staffId, entryId } = context.params;
      const deletedEntry = snap.data() as LedgerEntry;
      const processedMarkerRef = db.doc(`staff/${staffId}/finance/processedLedger/entries/${entryId}`);

      // Run as a transaction for atomicity.
      return db.runTransaction(async (transaction) => {
        const accounts = await db.collection(`staff/${staffId}/finance/accounts`).get();
        const accountTypes = new Map(accounts.docs.map((doc) => [doc.id, doc.data().type]));

        // Compute the original impact and then reverse it.
        const originalImpact = computeEntryImpact(deletedEntry, accountTypes);
        const reversedImpact = multiplyImpact(originalImpact, -1);

        const periodIds = getPeriodIdsForDate(new Date(deletedEntry.date));
        const allPeriodIds = Object.values(periodIds);

        await applyDeltasToAllPeriods(transaction, staffId, allPeriodIds, reversedImpact);

        // Remove the processed marker to allow reprocessing if the entry is re-added.
        transaction.delete(processedMarkerRef);
      });
    });

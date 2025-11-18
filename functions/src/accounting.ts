
import { format, getWeek, getYear } from 'date-fns';
import type { LedgerEntry, Summary, AccountType } from '../../src/types';

// Accounting rules: Assets and Expenses are debit-natured accounts.
// Liabilities, Equity, and Income are credit-natured accounts.
const DEBIT_NATURED_ACCOUNTS: AccountType[] = ["Assets", "Expenses"];
const CREDIT_NATURED_ACCOUNTS: AccountType[] = ["Liabilities", "Equity", "Income"];

/**
 * Returns the IDs for daily, weekly, monthly, and yearly summary documents.
 * @param {Date} date The date of the transaction.
 * @return {{daily: string, weekly: string, monthly: string, yearly: string}}
 */
export function getPeriodIdsForDate(date: Date) {
    return {
      daily: `daily-${format(date, 'yyyy-MM-dd')}`,
      weekly: `weekly-${getYear(date)}-${getWeek(date, { weekStartsOn: 1 })}`, // ISO week
      monthly: `monthly-${format(date, 'yyyy-MM')}`,
      yearly: `yearly-${format(date, 'yyyy')}`,
    };
}


/**
 * Computes the financial impact of a single ledger entry.
 * @param {LedgerEntry} entry The ledger entry.
 * @param {Map<string, AccountType>} accountTypes A map of account IDs to their types.
 * @return {Partial<Summary>} The computed impact (deltas).
 */
export function computeEntryImpact(entry: LedgerEntry, accountTypes: Map<string, AccountType>): Partial<Summary> {
    const impact: Partial<Summary> = {
        totalDebits: entry.amount,
        totalCredits: entry.amount,
        income: 0,
        expense: 0,
        net: 0,
        assets: 0,
        liabilities: 0,
        equity: 0,
    };

    const debitAccountType = accountTypes.get(entry.debitAccountId);
    const creditAccountType = accountTypes.get(entry.creditAccountId);

    // --- Process Debit Side ---
    if (debitAccountType) {
        if (DEBIT_NATURED_ACCOUNTS.includes(debitAccountType)) {
            (impact as any)[debitAccountType.toLowerCase()] += entry.amount;
        } else if (CREDIT_NATURED_ACCOUNTS.includes(debitAccountType)) {
            (impact as any)[debitAccountType.toLowerCase()] -= entry.amount;
        }
    }

    // --- Process Credit Side ---
    if (creditAccountType) {
        if (DEBIT_NATURED_ACCOUNTS.includes(creditAccountType)) {
            (impact as any)[creditAccountType.toLowerCase()] -= entry.amount;
        } else if (CREDIT_NATURED_ACCOUNTS.includes(creditAccountType)) {
            (impact as any)[creditAccountType.toLowerCase()] += entry.amount;
        }
    }
    
    // Calculate net income/expense
    impact.income = impact.income ?? 0;
    impact.expense = impact.expense ?? 0;
    impact.net = impact.income - impact.expense;

    return impact;
}


/**
 * Multiplies all values in an impact object by a scalar.
 * @param {Partial<Summary>} impact The impact object.
 * @param {number} scalar The number to multiply by.
 * @return {Partial<Summary>} The resulting impact object.
 */
export function multiplyImpact(impact: Partial<Summary>, scalar: number): Partial<Summary> {
    const result: Partial<Summary> = {};
    for (const key in impact) {
      if (typeof (impact as any)[key] === 'number') {
        (result as any)[key] = (impact as any)[key] * scalar;
      }
    }
    return result;
}

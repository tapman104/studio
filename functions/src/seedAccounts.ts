
// A script to seed the default chart of accounts for a given staff member.
// Usage: tsx src/seedAccounts.ts <staffId>
import * as admin from 'firebase-admin';
import type { Account } from '../../src/types';

// --- CONFIGURATION ---
// Initialize Firebase Admin SDK
// Make sure you have the service account key file and set the environment variable
// export GOOGLE_APPLICATION_CREDENTIALS="/path/to/your/service-account-file.json"
admin.initializeApp({
    projectId: 'studio-8687023245-fb24a', // Replace with your Firebase project ID
});
const db = admin.firestore();
const serverTimestamp = admin.firestore.FieldValue.serverTimestamp();

const staffId = process.argv[2]; // Get staffId from command line arguments

if (!staffId) {
    console.error("Error: Missing staffId. Usage: tsx src/seedAccounts.ts <staffId>");
    process.exit(1);
}

// --- DEFAULT CHART OF ACCOUNTS ---
const defaultAccounts: Omit<Account, 'id' | 'createdAt' | 'updatedAt'>[] = [
  // Assets
  { name: 'Cash', type: 'Assets', openingBalance: 0, openingBalanceType: 'debit', isControlAccount: false, isReconciliationAccount: false },
  { name: 'Bank', type: 'Assets', openingBalance: 0, openingBalanceType: 'debit', isControlAccount: false, isReconciliationAccount: false },
  { name: 'Accounts Receivable', type: 'Assets', openingBalance: 0, openingBalanceType: 'debit', isControlAccount: true, isReconciliationAccount: false },
  
  // Liabilities
  { name: 'Accounts Payable', type: 'Liabilities', openingBalance: 0, openingBalanceType: 'credit', isControlAccount: true, isReconciliationAccount: false },
  
  // Equity
  { name: 'Owner Capital', type: 'Equity', openingBalance: 0, openingBalanceType: 'credit', isControlAccount: false, isReconciliationAccount: false },

  // Income
  { name: 'Sales Income', type: 'Income', openingBalance: 0, openingBalanceType: 'credit', isControlAccount: false, isReconciliationAccount: false },
  { name: 'Service Income', type: 'Income', openingBalance: 0, openingBalanceType: 'credit', isControlAccount: false, isReconciliationAccount: false },

  // Expenses
  { name: 'Purchases', type: 'Expenses', openingBalance: 0, openingBalanceType: 'debit', isControlAccount: false, isReconciliationAccount: false },
  { name: 'Rent Expense', type: 'Expenses', openingBalance: 0, openingBalanceType: 'debit', isControlAccount: false, isReconciliationAccount: false },
  { name: 'Salary Expense', type: 'Expenses', openingBalance: 0, openingBalanceType: 'debit', isControlAccount: false, isReconciliationAccount: false },
  { name: 'Miscellaneous Expense', type: 'Expenses', openingBalance: 0, openingBalanceType: 'debit', isControlAccount: false, isReconciliationAccount: false },
];

// --- SEEDING FUNCTION ---
async function seedAccounts() {
  const accountsCollection = db.collection(`staff/${staffId}/finance/accounts`);
  
  console.log(`Starting to seed accounts for staff member: ${staffId}...`);

  const batch = db.batch();

  for (const acc of defaultAccounts) {
    const docRef = accountsCollection.doc(); // Auto-generate ID
    const newAccount = {
      ...acc,
      createdAt: serverTimestamp,
      updatedAt: serverTimestamp,
    };
    batch.set(docRef, newAccount);
    console.log(`  - Preparing to add: ${acc.name} (${acc.type})`);
  }

  try {
    await batch.commit();
    console.log('\nSuccessfully seeded default accounts!');
  } catch (error) {
    console.error('\nError seeding accounts:', error);
  }
}

seedAccounts();

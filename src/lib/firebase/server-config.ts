import * as admin from 'firebase-admin';

// Check if the GOOGLE_APPLICATION_CREDENTIALS environment variable is set,
// which is a good indicator of a server/production environment.
const hasApplicationDefault = process.env.GOOGLE_APPLICATION_CREDENTIALS;

let db: admin.firestore.Firestore;
let auth: admin.auth.Auth;

if (!admin.apps.length) {
  try {
    // Only initialize if the credentials are likely to be available.
    if (hasApplicationDefault) {
      admin.initializeApp({
        credential: admin.credential.applicationDefault(),
      });
    }
  } catch (error) {
    console.error('Firebase admin initialization error', error);
  }
}

// Ensure db and auth are exported, but they might be uninitialized if credentials are not available.
// The code using this should handle cases where Firebase is not initialized.
if (admin.apps.length) {
    db = admin.firestore();
    auth = admin.auth();
}

// @ts-ignore
export { db, auth };

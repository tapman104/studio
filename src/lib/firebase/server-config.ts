
import * as admin from 'firebase-admin';

// This will be populated by the App Hosting environment.
const GCLOUD_PROJECT = process.env.GCLOUD_PROJECT;

let db: admin.firestore.Firestore;
let auth: admin.auth.Auth;

if (!admin.apps.length) {
  try {
    admin.initializeApp({
      projectId: GCLOUD_PROJECT,
    });
  } catch (error) {
    console.error('Firebase admin initialization error', error);
  }
}

if (admin.apps.length) {
    db = admin.firestore();
    auth = admin.auth();
}

// @ts-ignore
export { db, auth };

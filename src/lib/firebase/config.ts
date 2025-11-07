'use client';

import { initializeApp, getApps, getApp, type FirebaseOptions } from 'firebase/app';
import { getAuth, setPersistence, browserLocalPersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getFunctions } from 'firebase/functions';

const firebaseConfig: FirebaseOptions = {
  projectId: 'studio-8687023245-fb24a',
  appId: '1:527041718141:web:07fcedac9a9bc01db2ce14',
  apiKey: 'AIzaSyBo0MgXVjzrhgwxyEzflXIddgNmI90wffo',
  authDomain: 'studio-8687023245-fb24a.firebaseapp.com',
  storageBucket: 'studio-8687023245-fb24a.appspot.com',
  messagingSenderId: '527041718141',
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const functions = getFunctions(app);

// Set persistence at the global level for consistency
setPersistence(auth, browserLocalPersistence);

export { app, auth, db, functions };

    
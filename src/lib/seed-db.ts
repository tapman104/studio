
'use server';

import { db } from './firebase/server-config';
import { siteConfig } from './site-config';

export async function seedDatabase() {
  if (!db) {
    throw new Error('Firestore admin is not initialized.');
  }

  const configDocRef = db.collection('config').doc('site');
  
  try {
    const configDoc = await configDocRef.get();
    
    if (configDoc.exists) {
      console.log('Site config document already exists. No seeding needed.');
      return { success: true, message: 'Configuration document already exists.' };
    } else {
      console.log('Site config document does not exist. Seeding...');
      await configDocRef.set(siteConfig);
      console.log('Successfully seeded site config document.');
      return { success: true, message: 'Successfully seeded the database configuration.' };
    }
  } catch (error: any) {
    console.error('Error seeding database:', error);
    return { success: false, message: `Error seeding database: ${error.message}` };
  }
}

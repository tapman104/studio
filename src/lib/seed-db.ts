
'use server';

import { db } from './firebase/server-config';
import { siteConfig, defaultFooterHtml } from './site-config';

export async function seedDatabase() {
  if (!db) {
    throw new Error('Firestore admin is not initialized.');
  }

  const configDocRef = db.collection('config').doc('site');
  const footerDocRef = db.collection('siteConfig').doc('footer');
  
  try {
    const configDoc = await configDocRef.get();
    const footerDoc = await footerDocRef.get();
    
    let configSeeded = false;
    let footerSeeded = false;

    if (configDoc.exists) {
      console.log('Site config document already exists.');
    } else {
      console.log('Seeding site config document...');
      await configDocRef.set(siteConfig);
      configSeeded = true;
      console.log('Successfully seeded site config.');
    }

    if (footerDoc.exists) {
      console.log('Footer config document already exists.');
    } else {
      console.log('Seeding footer config document...');
      await footerDocRef.set({ html: defaultFooterHtml });
      footerSeeded = true;
      console.log('Successfully seeded footer config.');
    }

    if (configSeeded || footerSeeded) {
      return { success: true, message: 'Successfully seeded database configuration.' };
    }
    
    return { success: true, message: 'Configuration documents already exist. No seeding needed.' };

  } catch (error: any) {
    console.error('Error seeding database:', error);
    return { success: false, message: `Error seeding database: ${error.message}` };
  }
}

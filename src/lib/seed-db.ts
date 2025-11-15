'use server';

import { db } from './firebase/server-config';
import { siteConfig } from './site-config';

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
      console.log('Site config document already exists. No seeding needed.');
    } else {
      console.log('Site config document does not exist. Seeding...');
      // Exclude footer from the main site config
      const { footer, ...mainConfig } = siteConfig;
      await configDocRef.set(mainConfig);
      console.log('Successfully seeded site config document.');
      configSeeded = true;
    }

    if (footerDoc.exists) {
      console.log('Footer config document already exists. No seeding needed.');
    } else {
      console.log('Footer config document does not exist. Seeding...');
      await footerDocRef.set({ html: siteConfig.footer.html });
      console.log('Successfully seeded footer config document.');
      footerSeeded = true;
    }

    if (!configSeeded && !footerSeeded) {
      return { success: true, message: 'All configuration documents already exist.' };
    }

    return { success: true, message: 'Successfully seeded the database configuration.' };

  } catch (error: any) {
    console.error('Error seeding database:', error);
    return { success: false, message: `Error seeding database: ${error.message}` };
  }
}

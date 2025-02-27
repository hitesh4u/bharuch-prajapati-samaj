import { db } from '../server/db';
import fs from 'fs';
import path from 'path';
import { matrimonialProfiles, users } from '@shared/schema';

async function createBackup() {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupDir = path.join(__dirname, '..', 'backups');
  
  // Create backups directory if it doesn't exist
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir);
  }

  try {
    // Backup matrimonial profiles
    const profiles = await db.select().from(matrimonialProfiles);
    fs.writeFileSync(
      path.join(backupDir, `matrimonial_profiles_${timestamp}.json`),
      JSON.stringify(profiles, null, 2)
    );

    // Backup users
    const usersData = await db.select().from(users);
    fs.writeFileSync(
      path.join(backupDir, `users_${timestamp}.json`),
      JSON.stringify(usersData, null, 2)
    );

    console.log('Backup completed successfully');
    console.log('Backup files created:');
    console.log(`- matrimonial_profiles_${timestamp}.json`);
    console.log(`- users_${timestamp}.json`);
  } catch (error) {
    console.error('Error creating backup:', error);
    process.exit(1);
  }
}

createBackup();

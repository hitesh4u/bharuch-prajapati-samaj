import cron from 'node-cron';
import { backupData } from './backup';

// Schedule backup to run daily at midnight
cron.schedule('0 0 * * *', async () => {
  console.log('Starting scheduled backup...');
  try {
    const success = await backupData();
    if (success) {
      console.log('Scheduled backup completed successfully');
    } else {
      console.error('Scheduled backup failed');
    }
  } catch (error) {
    console.error('Error during scheduled backup:', error);
  }
});

console.log('Backup scheduler started. Backups will run daily at midnight.');

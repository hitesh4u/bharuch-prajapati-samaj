import type { ScheduledTask } from 'node-cron';
import cron from 'node-cron';
import { backupData } from './backup';

// Schedule backup to run daily at midnight
const backupTask: ScheduledTask = cron.schedule('0 0 * * *', async () => {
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

// Also schedule a backup every 6 hours for additional safety
const safeguardBackupTask: ScheduledTask = cron.schedule('0 */6 * * *', async () => {
  console.log('Starting safeguard backup...');
  try {
    const success = await backupData();
    if (success) {
      console.log('Safeguard backup completed successfully');
    } else {
      console.error('Safeguard backup failed');
    }
  } catch (error) {
    console.error('Error during safeguard backup:', error);
  }
});

// Export tasks so they can be stopped if needed
export const backupTasks = {
  daily: backupTask,
  safeguard: safeguardBackupTask
};

console.log('Backup scheduler started. Backups will run daily at midnight and every 6 hours.');
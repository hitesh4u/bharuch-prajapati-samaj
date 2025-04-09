import cron from 'node-cron';
import { db } from './db';
import { notifications } from '@shared/schema';
import { eq, and, lte } from 'drizzle-orm';
import { retryFailedNotifications } from './utils/notifications';

/**
 * Scheduler for handling notifications
 */
class NotificationScheduler {
  private task: cron.ScheduledTask;
  
  constructor() {
    // Schedule to run every 5 minutes to process and retry failed notifications
    this.task = cron.schedule('*/5 * * * *', async () => {
      try {
        await this.processNotifications();
      } catch (error) {
        console.error('Error processing notifications:', error);
      }
    });
    
    console.log('Notification scheduler initialized - processing notifications every 5 minutes');
    
    // Run immediately on startup (after 15 seconds) to give server time to fully initialize
    setTimeout(() => {
      this.processNotifications().catch(error => {
        console.error('Error in initial notification processing:', error);
      });
    }, 15000);
  }
  
  /**
   * Process notifications
   * - Retry failed notifications
   * - This will expand in the future to include other notification-related tasks
   */
  private async processNotifications() {
    try {
      // Retry notifications that have failed but can be retried
      await retryFailedNotifications();
      
      // Future: Check for pending notifications that need to be sent
      // Future: Delete old notifications to keep the table size reasonable
    } catch (error) {
      console.error('Error processing notifications:', error);
    }
  }
  
  /**
   * Start the scheduler
   */
  start() {
    this.task.start();
    console.log('Notification scheduler started');
  }
  
  /**
   * Stop the scheduler
   */
  stop() {
    this.task.stop();
    console.log('Notification scheduler stopped');
  }
}

// Create and export the scheduler instance
export const notificationScheduler = new NotificationScheduler();
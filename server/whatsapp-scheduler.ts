import cron from 'node-cron';
import { db } from './db';
import { whatsappBroadcasts } from '@shared/schema';
import { eq, lte, and } from 'drizzle-orm';
import { storage } from './storage';

/**
 * Scheduler for handling WhatsApp broadcasts
 */
class WhatsappScheduler {
  private task: cron.ScheduledTask;
  
  constructor() {
    // Schedule to run every 10 seconds to check for broadcasts
    this.task = cron.schedule('*/10 * * * * *', async () => {
      try {
        await this.processScheduledBroadcasts();
      } catch (error) {
        console.error('Error processing scheduled WhatsApp broadcasts:', error);
      }
    });
    
    console.log('WhatsApp broadcast scheduler initialized - checking for scheduled broadcasts every 10 seconds');
    
    // Run immediately on startup
    setTimeout(() => {
      this.processScheduledBroadcasts().catch(error => {
        console.error('Error in initial broadcast check:', error);
      });
    }, 5000);
  }
  
  /**
   * Process all broadcasts that are scheduled and past their scheduled time
   */
  private async processScheduledBroadcasts() {
    try {
      // Find all scheduled broadcasts where the scheduled time has passed
      const now = new Date();
      const scheduledBroadcasts = await db
        .select()
        .from(whatsappBroadcasts)
        .where(
          and(
            eq(whatsappBroadcasts.status, 'scheduled'),
            lte(whatsappBroadcasts.scheduledFor, now)
          )
        );
      
      if (scheduledBroadcasts.length === 0) {
        return;
      }
      
      console.log(`Found ${scheduledBroadcasts.length} broadcasts scheduled to be sent now`);
      
      // Process each broadcast
      for (const broadcast of scheduledBroadcasts) {
        console.log(`Processing scheduled broadcast ${broadcast.id}: ${broadcast.title}`);
        try {
          const result = await storage.sendWhatsappBroadcast(broadcast.id);
          console.log(`Broadcast ${broadcast.id} result:`, result);
        } catch (error) {
          console.error(`Error sending scheduled broadcast ${broadcast.id}:`, error);
        }
      }
    } catch (error) {
      console.error('Error checking for scheduled broadcasts:', error);
    }
  }
  
  /**
   * Start the scheduler
   */
  start() {
    this.task.start();
    console.log('WhatsApp broadcast scheduler started');
  }
  
  /**
   * Stop the scheduler
   */
  stop() {
    this.task.stop();
    console.log('WhatsApp broadcast scheduler stopped');
  }
}

// Create and export the scheduler instance
export const whatsappScheduler = new WhatsappScheduler();
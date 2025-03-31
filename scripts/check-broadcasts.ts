import { db } from '../server/db';
import { whatsappBroadcasts } from '@shared/schema';
import { eq, lte, and } from 'drizzle-orm';
import { storage } from '../server/storage';

async function checkScheduledBroadcasts() {
  try {
    // Find all scheduled broadcasts where the scheduled time has passed
    const now = new Date();
    console.log(`Current time: ${now.toISOString()}`);
    
    const scheduledBroadcasts = await db
      .select()
      .from(whatsappBroadcasts)
      .where(
        and(
          eq(whatsappBroadcasts.status, 'scheduled'),
          lte(whatsappBroadcasts.scheduledFor, now)
        )
      );
    
    console.log(`Found ${scheduledBroadcasts.length} broadcasts scheduled to be sent now:`, scheduledBroadcasts);
    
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

// Run the check
checkScheduledBroadcasts().then(() => {
  console.log('Broadcast check completed');
  process.exit(0);
}).catch(err => {
  console.error('Fatal error during broadcast check:', err);
  process.exit(1);
});
import { db } from '../server/db';
import { whatsappBroadcasts } from '../shared/schema';
import { storage } from '../server/storage';
import { and, eq, lte } from 'drizzle-orm';

async function processBroadcasts() {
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
    
    console.log(`Current time: ${now.toISOString()}`);
    console.log(`Found ${scheduledBroadcasts.length} broadcasts scheduled to be sent now:`, scheduledBroadcasts);
    
    if (scheduledBroadcasts.length === 0) {
      return;
    }
    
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

// Run the function
processBroadcasts().then(() => {
  console.log('Done');
  process.exit(0);
}).catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
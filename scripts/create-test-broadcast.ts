import { db } from '../server/db';
import { whatsappBroadcasts } from '../shared/schema';

async function createTestBroadcast() {
  // Set scheduled time for 1 minute from now
  const scheduledTime = new Date();
  scheduledTime.setMinutes(scheduledTime.getMinutes() + 1);
  
  console.log(`Creating test broadcast scheduled for ${scheduledTime.toISOString()}`);
  
  try {
    const [broadcast] = await db
      .insert(whatsappBroadcasts)
      .values({
        title: 'Test SMS Broadcast',
        message: 'This is a test broadcast with SMS fallback. Time: ' + new Date().toISOString(),
        scheduledFor: scheduledTime,
        status: 'scheduled',
        recipientType: 'all',
        createdAt: new Date(),
        createdBy: 3, // Admin user ID
        totalRecipients: 1,
        successCount: 0,
        failureCount: 0
      })
      .returning();
      
    console.log('Test broadcast created:', broadcast);
  } catch (error) {
    console.error('Error creating test broadcast:', error);
  }
}

// Run the function
createTestBroadcast().then(() => {
  console.log('Done');
  process.exit(0);
}).catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
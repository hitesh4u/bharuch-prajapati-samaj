import { db } from '../server/db';
import { whatsappBroadcasts } from '../shared/schema';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function createWhatsAppTest() {
  try {
    // Schedule a broadcast 1 minute from now
    const now = new Date();
    const scheduledTime = new Date(now.getTime() + 60 * 1000); // 1 minute from now
    
    console.log(`Current time: ${now.toISOString()}`);
    console.log(`Scheduling broadcast for: ${scheduledTime.toISOString()}`);
    
    // Create the broadcast
    const result = await db.insert(whatsappBroadcasts).values({
      title: 'WhatsApp Test Broadcast',
      message: `This is a test broadcast message sent via WhatsApp with SMS fallback. Time: ${now.toISOString()}`,
      scheduledFor: scheduledTime,
      status: 'scheduled',
      recipientType: 'all',
      filterCriteria: '',
      createdAt: now,
      createdBy: 3, // Admin user ID
      totalRecipients: 1,
      successCount: 0,
      failureCount: 0
    }).returning();
    
    console.log('Created broadcast:', result);
  } catch (error) {
    console.error('Error creating test broadcast:', error);
  }
}

// Run the function
createWhatsAppTest().then(() => {
  console.log('Test broadcast created successfully');
  process.exit(0);
}).catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
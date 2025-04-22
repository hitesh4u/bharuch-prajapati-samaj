import dotenv from 'dotenv';
import { sendAdminNewProfileNotification } from '../server/utils/notifications';

// Load environment variables
dotenv.config();

// Mock matrimonial profile data
const mockProfile = {
  id: 99999,
  uniqueId: 'TEST-001',
  name: 'Test User',
  gender: 'M',
  contact: '9429427319',
  status: 'pending',
  createdAt: new Date(),
  updatedAt: new Date(),
  // Other fields can be undefined as they're not needed for this test
};

async function testProfileNotification() {
  console.log('Testing matrimonial profile notification to admin phone number...');
  
  try {
    const result = await sendAdminNewProfileNotification(mockProfile as any);
    
    if (result) {
      console.log('✅ Successfully sent notification to admin!');
    } else {
      console.error('❌ Failed to send notification to admin');
    }
  } catch (error) {
    console.error('Error in test script:', error);
  }
}

// Run the test
testProfileNotification().then(() => {
  console.log('Test completed');
  process.exit(0);
}).catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
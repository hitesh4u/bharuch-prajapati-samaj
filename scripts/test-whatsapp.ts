import { sendWhatsAppMessage } from '../server/utils/twilio';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Test phone number
const testPhoneNumber = '+919429427319'; // Replace with your test number if needed

async function testWhatsAppMessage() {
  console.log('Testing WhatsApp messaging with Twilio...');
  console.log(`Sending test message to ${testPhoneNumber}`);
  
  try {
    const result = await sendWhatsAppMessage(
      testPhoneNumber,
      'This is a test message sent via WhatsApp using the Twilio API. If WhatsApp delivery fails, it will fall back to SMS.'
    );
    
    if (result.success) {
      console.log('Message sent successfully!');
      console.log('Message ID:', result.messageId);
    } else {
      console.error('Failed to send message:', result.error);
    }
  } catch (error) {
    console.error('Error in test script:', error);
  }
}

// Run the test
testWhatsAppMessage().then(() => {
  console.log('Test completed');
  process.exit(0);
}).catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
// Script to directly send a WhatsApp message to a specific number
import dotenv from 'dotenv';
import twilio from 'twilio';

// Load environment variables
dotenv.config();

// Target phone number to send to
const targetNumber = '+919429427319';

// Message to send
const messageBody = 'Hello from Prajapati Samaj! This is a test message sent directly from our system.';

// Initialize Twilio client with credentials
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

// Check if Twilio credentials are available
if (!accountSid || !authToken || !twilioPhoneNumber) {
  console.error('Error: Twilio credentials missing. Check your environment variables.');
  process.exit(1);
}

// Create Twilio client
const client = twilio(accountSid, authToken);

// Function to send the message
async function sendWhatsAppMessage() {
  try {
    console.log(`Sending WhatsApp message to: ${targetNumber}`);
    
    // Try sending a regular SMS instead of WhatsApp
    console.log('Sending regular SMS message instead of WhatsApp...');
    const message = await client.messages.create({
      body: messageBody,
      from: twilioPhoneNumber,
      to: targetNumber,
    });
    
    console.log(`Message sent successfully!`);
    console.log(`Message SID: ${message.sid}`);
    console.log(`Status: ${message.status}`);
    
    return { success: true, messageId: message.sid };
  } catch (error) {
    console.error('Error sending WhatsApp message:', error);
    return { 
      success: false, 
      error: error.message || 'Unknown error sending WhatsApp message'
    };
  }
}

// Execute the function
sendWhatsAppMessage()
  .then(result => {
    if (result.success) {
      console.log('Message sent successfully!');
    } else {
      console.error(`Failed to send message: ${result.error}`);
    }
  })
  .catch(err => {
    console.error('Unexpected error:', err);
  });
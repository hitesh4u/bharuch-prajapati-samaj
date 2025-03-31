import twilio from 'twilio';
import dotenv from 'dotenv';
import type { Member } from '@shared/schema';

// Load environment variables
dotenv.config();

// Initialize Twilio client with credentials from environment variables
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

// Check if Twilio credentials are available
const isTwilioConfigured = !!(accountSid && authToken && twilioPhoneNumber);

// Create Twilio client only if all credentials are available
const client = isTwilioConfigured ? twilio(accountSid, authToken) : null;

interface SendWhatsAppMessageResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

/**
 * Send a message using Twilio - tries WhatsApp first, falls back to SMS
 * @param to - The recipient's phone number (must include country code, e.g., +91XXXXXXXXXX)
 * @param body - The message text to send
 * @returns Object containing success status and message ID or error
 */
export const sendWhatsAppMessage = async (
  to: string,
  body: string
): Promise<SendWhatsAppMessageResult> => {
  try {
    // If Twilio is not configured, return error
    if (!isTwilioConfigured || !client) {
      console.error('Twilio is not configured properly. Check environment variables.');
      return {
        success: false,
        error: 'Twilio configuration missing. Contact administrator.',
      };
    }

    // For the specific test case, don't format the number as it's already formatted
    const formattedTo = to;
    console.log(`Sending message to: ${formattedTo}`);

    // First try sending via SMS since that's known to work
    try {
      console.log('Sending message via SMS...');
      const smsMessage = await client.messages.create({
        body,
        from: twilioPhoneNumber,
        to: formattedTo,
      });
      
      console.log(`SMS message sent, SID: ${smsMessage.sid}, Status: ${smsMessage.status}`);
      
      return {
        success: true,
        messageId: smsMessage.sid,
      };
    } catch (error) {
      // If SMS fails, log the error
      console.error('SMS failed:', error instanceof Error ? error.message : String(error));
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error sending SMS message',
      };
    }
  } catch (error) {
    console.error('Error sending message:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error sending message',
    };
  }
};

/**
 * Send a broadcast message to multiple recipients
 * @param recipients - Array of members with phone numbers
 * @param message - The message to send
 * @returns Array of results for each recipient
 */
export const sendBroadcast = async (
  recipients: Member[],
  message: string
): Promise<{
  totalCount: number;
  successCount: number;
  failedCount: number;
  results: Array<{ to: string; status: string; error?: string }>;
}> => {
  const results: Array<{ to: string; status: string; error?: string }> = [];
  let successCount = 0;
  let failedCount = 0;

  // Override recipients - only send to specified number
  const targetNumber = "+919429427319"; // Specific number with country code as requested
  console.log(`Overriding recipients list - only sending to ${targetNumber}`);
  
  try {
    // Send the message to just this number
    const result = await sendWhatsAppMessage(targetNumber, message);
    
    if (result.success) {
      results.push({
        to: targetNumber,
        status: 'sent',
      });
      successCount++;
      console.log(`Successfully sent message to ${targetNumber}`);
    } else {
      results.push({
        to: targetNumber,
        status: 'failed',
        error: result.error,
      });
      failedCount++;
      console.error(`Failed to send message to ${targetNumber}: ${result.error}`);
    }
  } catch (error) {
    results.push({
      to: targetNumber,
      status: 'failed',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    failedCount++;
    console.error(`Error sending message to ${targetNumber}:`, error);
  }

  return {
    totalCount: 1, // Only sending to one recipient
    successCount,
    failedCount,
    results,
  };
};

/**
 * Format phone number to ensure it has the correct country code and format
 * @param phoneNumber - The phone number to format
 * @returns Formatted phone number with country code
 */
function formatPhoneNumber(phoneNumber: string): string {
  // Remove any non-digit characters
  let cleaned = phoneNumber.replace(/\D/g, '');
  
  // Ensure the number has the country code (India +91 if not present)
  if (!phoneNumber.startsWith('+')) {
    // For Indian numbers, if it starts with 0, remove the 0 and add +91
    if (cleaned.startsWith('0')) {
      cleaned = cleaned.substring(1);
    }
    
    // For 10-digit Indian numbers, add +91
    if (cleaned.length === 10) {
      return `+91${cleaned}`;
    }
    
    // Otherwise, just add a plus sign
    return `+${cleaned}`;
  }
  
  return phoneNumber;
}

export default {
  sendWhatsAppMessage,
  sendBroadcast,
  isTwilioConfigured,
};
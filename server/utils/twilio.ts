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
 * Send a WhatsApp message using Twilio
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

    // Format the recipient number if needed
    const formattedTo = formatPhoneNumber(to);

    // Send the message via Twilio's WhatsApp API
    const message = await client.messages.create({
      body,
      from: `whatsapp:${twilioPhoneNumber}`,
      to: `whatsapp:${formattedTo}`,
    });

    console.log(`WhatsApp message sent to ${to}, SID: ${message.sid}`);
    
    return {
      success: true,
      messageId: message.sid,
    };
  } catch (error) {
    console.error('Error sending WhatsApp message:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error sending WhatsApp message',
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

  // Process recipients in batches to avoid rate limiting
  for (const member of recipients) {
    if (!member.mobileNumber) {
      results.push({
        to: `Unknown (ID: ${member.id})`,
        status: 'failed',
        error: 'No mobile number available',
      });
      failedCount++;
      continue;
    }

    try {
      const result = await sendWhatsAppMessage(member.mobileNumber ?? '', message);
      
      if (result.success) {
        results.push({
          to: member.mobileNumber ?? '',
          status: 'sent',
        });
        successCount++;
      } else {
        results.push({
          to: member.mobileNumber ?? '',
          status: 'failed',
          error: result.error,
        });
        failedCount++;
      }
    } catch (error) {
      results.push({
        to: member.mobileNumber ?? '',
        status: 'failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      failedCount++;
    }

    // Small delay to avoid hitting rate limits
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  return {
    totalCount: recipients.length,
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
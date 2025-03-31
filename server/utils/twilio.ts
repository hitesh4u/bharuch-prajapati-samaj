import twilio from 'twilio';
import { Member } from '@shared/schema';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Initialize Twilio client with credentials from environment variables
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;
const twilioWhatsAppBusinessProfileId = process.env.TWILIO_WHATSAPP_BUSINESS_PROFILE_ID;

// Check if Twilio credentials are available
const isTwilioConfigured = !!(accountSid && authToken && twilioPhoneNumber);
const isWhatsAppConfigured = !!(twilioWhatsAppBusinessProfileId);

console.log(`Twilio configuration status: ${isTwilioConfigured ? 'Configured' : 'Not Configured'}`);
console.log(`WhatsApp configuration status: ${isWhatsAppConfigured ? 'Configured' : 'Not Configured'}`);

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
const sendWhatsAppMessage = async (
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

    // Format the recipient's phone number
    const formattedTo = to;
    console.log(`Sending message to: ${formattedTo}`);

    // First try sending via WhatsApp if configured
    if (isWhatsAppConfigured) {
      try {
        console.log('Sending message via WhatsApp using business profile...');
        
        // If using a template, we'd prepare it here
        // This example uses direct message which requires business approval
        const whatsappMessage = await client.messages.create({
          body,
          from: `whatsapp:${twilioPhoneNumber}`,
          to: `whatsapp:${formattedTo}`,
          // Optionally add WhatsApp specific parameters if using templates
          // contentSid: templateId,
          // contentVariables: JSON.stringify({...})
        });
        
        console.log(`WhatsApp message sent, SID: ${whatsappMessage.sid}, Status: ${whatsappMessage.status}`);
        
        return {
          success: true,
          messageId: whatsappMessage.sid,
        };
      } catch (error) {
        // If WhatsApp fails, log the error and try SMS as fallback
        console.error('WhatsApp failed:', error instanceof Error ? error.message : String(error));
        console.log('Falling back to SMS...');
      }
    } else {
      console.log('WhatsApp Business API not configured, skipping WhatsApp attempt');
    }
    
    // If we reach here, either WhatsApp isn't configured or the attempt failed
    console.log('Sending message via SMS...');
    
    try {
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
    } catch (smsError) {
      // If SMS also fails, log the error
      console.error('SMS failed:', smsError instanceof Error ? smsError.message : String(smsError));
      return {
        success: false,
        error: smsError instanceof Error ? smsError.message : 'Failed to send message via both WhatsApp and SMS',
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
const sendBroadcast = async (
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

  // For testing purposes, we'll still allow an override option
  const useTestMode = process.env.NODE_ENV === 'test' || process.env.WHATSAPP_TEST_MODE === 'true';
  const testTargetNumber = "+919429427319"; // Test number with country code
  
  // Determine the actual recipients list
  const actualRecipients = useTestMode 
    ? [{ mobileNumber: testTargetNumber, firstName: 'Test', lastName: 'User' }] 
    : recipients;
  
  if (useTestMode) {
    console.log(`TEST MODE: Overriding recipients list - only sending to ${testTargetNumber}`);
  } else {
    console.log(`Sending WhatsApp broadcast to ${actualRecipients.length} recipients`);
  }
  
  // Process each recipient
  for (const recipient of actualRecipients) {
    // Skip if recipient has no mobile number
    if (!recipient.mobileNumber) {
      console.log(`Skipping recipient with no mobile number`);
      continue;
    }
    
    const to = formatPhoneNumber(recipient.mobileNumber);
    
    try {
      // Send the message
      const result = await sendWhatsAppMessage(to, message);
      
      if (result.success) {
        results.push({
          to,
          status: 'sent',
        });
        successCount++;
        console.log(`Successfully sent message to ${to}`);
      } else {
        results.push({
          to,
          status: 'failed',
          error: result.error,
        });
        failedCount++;
        console.error(`Failed to send message to ${to}: ${result.error}`);
      }
    } catch (error) {
      results.push({
        to,
        status: 'failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      failedCount++;
      console.error(`Error sending message to ${to}:`, error);
    }
    
    // Add a small delay between messages to avoid rate limiting
    if (actualRecipients.length > 1) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  return {
    totalCount: actualRecipients.length,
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

// Export the utility functions
export {
  sendWhatsAppMessage,
  sendBroadcast,
  isTwilioConfigured,
  isWhatsAppConfigured
};
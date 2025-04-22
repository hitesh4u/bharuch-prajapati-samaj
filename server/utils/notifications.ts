import { Notification, InsertNotification, User, MatrimonialProfile } from '@shared/schema';
import { db } from '../db';
import { notifications } from '@shared/schema';
import { eq, and, sql } from 'drizzle-orm';
import { sendWhatsAppMessage } from './twilio';
import { storage } from '../storage';

/**
 * Send a notification to a user
 * @param notification The notification data to save and send
 * @returns The created notification with send status
 */
export async function sendNotification(
  notificationData: InsertNotification
): Promise<Notification> {
  try {
    // Removed notification creation log
    
    // Insert the notification into the database first
    const [notification] = await db
      .insert(notifications)
      .values({
        ...notificationData,
        status: 'pending',
        createdAt: new Date(),
      })
      .returning();
    
    // If no recipient ID, we can't send the notification
    if (!notification.recipientId) {
      console.log(`No recipient for notification ID ${notification.id}`);
      
      // Update the notification status
      await db
        .update(notifications)
        .set({
          status: 'failed',
          failureReason: 'No recipient specified',
        })
        .where(eq(notifications.id, notification.id));
      
      return {
        ...notification,
        status: 'failed',
        failureReason: 'No recipient specified',
      };
    }
    
    // Get the recipient details
    const user = await storage.getUserById(notification.recipientId);
    if (!user) {
      console.log(`Recipient user ${notification.recipientId} not found for notification ${notification.id}`);
      
      // Update the notification status
      await db
        .update(notifications)
        .set({
          status: 'failed',
          failureReason: 'Recipient not found',
        })
        .where(eq(notifications.id, notification.id));
      
      return {
        ...notification,
        status: 'failed',
        failureReason: 'Recipient not found',
      };
    }
    
    // Send the notification based on the delivery method
    let success = false;
    let error = '';
    
    switch (notification.deliveryMethod) {
      case 'whatsapp':
        const result = await sendWhatsAppMessage(user.username, notification.message);
        success = result.success;
        error = result.error || '';
        break;
        
      // Add more delivery methods as needed (email, SMS, etc.)
      default:
        success = false;
        error = `Unsupported delivery method: ${notification.deliveryMethod}`;
    }
    
    // Update the notification status based on the result
    const updatedStatus = success ? 'sent' : 'failed';
    
    const [updatedNotification] = await db
      .update(notifications)
      .set({
        status: updatedStatus,
        sentAt: success ? new Date() : undefined,
        failureReason: success ? undefined : error,
      })
      .where(eq(notifications.id, notification.id))
      .returning();
    
    return updatedNotification;
  } catch (error) {
    console.error('Error sending notification:', error);
    throw error;
  }
}

/**
 * Create and send a matrimonial profile creation notification
 * @param profile The matrimonial profile that was created
 * @param userId The ID of the user who created the profile
 */
export async function sendProfileCreationNotification(
  profile: MatrimonialProfile,
  userId: number
): Promise<Notification | null> {
  try {
    const notificationData: InsertNotification = {
      type: 'matrimonial_profile_created',
      title: 'Matrimonial Profile Created',
      message: `Your matrimonial profile (${profile.uniqueId}) has been created successfully. It is now pending approval by an administrator. You will be notified when your profile is approved.`,
      recipientId: userId,
      relatedEntityId: profile.id,
      relatedEntityType: 'matrimonial_profile',
      deliveryMethod: 'whatsapp',
    };
    
    return await sendNotification(notificationData);
  } catch (error) {
    console.error('Error sending profile creation notification:', error);
    return null;
  }
}

/**
 * Create and send a matrimonial profile approval notification
 * @param profile The matrimonial profile that was approved
 */
export async function sendProfileApprovalNotification(
  profile: MatrimonialProfile
): Promise<Notification | null> {
  try {
    // Skip if no userId associated with the profile
    if (!profile.userId) {
      console.log(`No user ID associated with profile ${profile.id}, skipping approval notification`);
      return null;
    }
    
    const notificationData: InsertNotification = {
      type: 'matrimonial_profile_approved',
      title: 'Matrimonial Profile Approved',
      message: `Congratulations! Your matrimonial profile (${profile.uniqueId}) has been approved. It is now visible to other users. Log in to see your profile and start browsing other matches.`,
      recipientId: profile.userId,
      relatedEntityId: profile.id,
      relatedEntityType: 'matrimonial_profile',
      deliveryMethod: 'whatsapp',
    };
    
    return await sendNotification(notificationData);
  } catch (error) {
    console.error('Error sending profile approval notification:', error);
    return null;
  }
}

/**
 * Create and send a matrimonial profile rejection notification
 * @param profile The matrimonial profile that was rejected
 * @param reason The reason for rejection (optional)
 */
export async function sendProfileRejectionNotification(
  profile: MatrimonialProfile,
  reason?: string
): Promise<Notification | null> {
  try {
    // Skip if no userId associated with the profile
    if (!profile.userId) {
      console.log(`No user ID associated with profile ${profile.id}, skipping rejection notification`);
      return null;
    }
    
    const reasonText = reason ? `Reason: ${reason}` : '';
    
    const notificationData: InsertNotification = {
      type: 'matrimonial_profile_rejected',
      title: 'Matrimonial Profile Rejected',
      message: `Your matrimonial profile (${profile.uniqueId}) has been rejected. ${reasonText} Please contact the administrator for more information.`,
      recipientId: profile.userId,
      relatedEntityId: profile.id,
      relatedEntityType: 'matrimonial_profile',
      deliveryMethod: 'whatsapp',
    };
    
    return await sendNotification(notificationData);
  } catch (error) {
    console.error('Error sending profile rejection notification:', error);
    return null;
  }
}

/**
 * Create and send a matrimonial profile payment received notification
 * @param profile The matrimonial profile for which payment was received
 * @param adminId The ID of the admin who confirmed the payment
 */
export async function sendPaymentReceivedNotification(
  profile: MatrimonialProfile,
  adminId: number
): Promise<Notification | null> {
  try {
    // Skip if no userId associated with the profile
    if (!profile.userId) {
      console.log(`No user ID associated with profile ${profile.id}, skipping payment notification`);
      return null;
    }
    
    const notificationData: InsertNotification = {
      type: 'matrimonial_payment_received',
      title: 'Payment Received',
      message: `Your payment for matrimonial profile (${profile.uniqueId}) has been received and confirmed. Your profile is now fully activated. Thank you for completing your registration!`,
      recipientId: profile.userId,
      relatedEntityId: profile.id,
      relatedEntityType: 'matrimonial_profile',
      deliveryMethod: 'whatsapp',
      metadata: { adminId },
    };
    
    return await sendNotification(notificationData);
  } catch (error) {
    console.error('Error sending payment received notification:', error);
    return null;
  }
}

/**
 * Create and send a notification when a matrimonial profile is viewed
 * @param profile The matrimonial profile that was viewed
 * @param viewerId The ID of the user who viewed the profile
 */
export async function sendProfileViewedNotification(
  profile: MatrimonialProfile,
  viewerId: number
): Promise<Notification | null> {
  try {
    // Skip if no userId associated with the profile
    if (!profile.userId) {
      console.log(`No user ID associated with profile ${profile.id}, skipping view notification`);
      return null;
    }
    
    // Get the viewer's name if available
    let viewerName = 'Someone';
    try {
      const viewer = await storage.getUserById(viewerId);
      if (viewer) {
        viewerName = viewer.username;
      }
    } catch (error) {
      console.error('Error getting viewer details:', error);
    }
    
    const notificationData: InsertNotification = {
      type: 'matrimonial_profile_viewed',
      title: 'Profile Viewed',
      message: `${viewerName} viewed your matrimonial profile (${profile.uniqueId}). Log in to see your profile statistics.`,
      recipientId: profile.userId,
      relatedEntityId: profile.id,
      relatedEntityType: 'matrimonial_profile',
      deliveryMethod: 'whatsapp',
      metadata: { viewerId },
    };
    
    return await sendNotification(notificationData);
  } catch (error) {
    console.error('Error sending profile viewed notification:', error);
    return null;
  }
}

/**
 * Create and send a notification to admins when a new user is registered
 * @param user The newly registered user
 */
export async function sendNewUserRegisteredNotification(
  user: User
): Promise<void> {
  try {
    // Get all admin users
    const adminUsers = await storage.getAllAdminUsers();
    
    if (!adminUsers || adminUsers.length === 0) {
      console.log('No admin users found to notify about new user registration');
      return;
    }
    
    const notificationData: InsertNotification = {
      type: 'new_user_registered',
      title: 'New User Registration',
      message: `A new user has registered: ${user.username} (${user.email}). The account is pending approval.`,
      relatedEntityId: user.id,
      relatedEntityType: 'user',
      deliveryMethod: 'in_app', // Admin notifications are in-app only
    };
    
    // Send to each admin
    for (const admin of adminUsers) {
      // Skip if the admin user has no ID
      if (!admin.id) continue;
      
      await sendNotification({
        ...notificationData,
        recipientId: admin.id,
      });
    }
  } catch (error) {
    console.error('Error sending new user registration notification:', error);
  }
}

/**
 * Create and send a notification to admins when a new matrimonial profile is created
 * @param profile The newly created matrimonial profile
 * @param userId The ID of the user who created the profile
 */
export async function sendNewMatrimonialProfileNotification(
  profile: MatrimonialProfile,
  userId: number
): Promise<void> {
  try {
    // Get all admin users
    const adminUsers = await storage.getAllAdminUsers();
    
    if (!adminUsers || adminUsers.length === 0) {
      console.log('No admin users found to notify about new matrimonial profile');
      return;
    }
    
    // Try to get user details
    let username = 'A user';
    try {
      const user = await storage.getUserById(userId);
      if (user) {
        username = user.username;
      }
    } catch (error) {
      console.error('Error getting user details for notification:', error);
    }
    
    const notificationData: InsertNotification = {
      type: 'new_matrimonial_profile',
      title: 'New Matrimonial Profile',
      message: `${username} has created a new matrimonial profile (${profile.uniqueId}). It is pending your approval.`,
      relatedEntityId: profile.id,
      relatedEntityType: 'matrimonial_profile',
      deliveryMethod: 'in_app', // Admin notifications are in-app only
    };
    
    // Send to each admin
    for (const admin of adminUsers) {
      // Skip if the admin user has no ID
      if (!admin.id) continue;
      
      await sendNotification({
        ...notificationData,
        recipientId: admin.id,
      });
    }
  } catch (error) {
    console.error('Error sending new matrimonial profile notification:', error);
  }
}

/**
 * Retry sending failed notifications up to a maximum retry count
 * @param maxRetries The maximum number of retry attempts (default: 3)
 * @param batchSize The maximum number of notifications to process at once (default: 10)
 */
export async function retryFailedNotifications(maxRetries: number = 3, batchSize: number = 10): Promise<void> {
  try {
    // Get a limited batch of failed notifications with retry count less than maxRetries
    const failedNotifications = await db
      .select()
      .from(notifications)
      .where(
        and(
          eq(notifications.status, 'failed'),
          sql`${notifications.retryCount} < ${maxRetries}`
        )
      )
      .limit(batchSize); // Process only a limited batch at a time
    
    if (failedNotifications.length === 0) {
      return;
    }
    
    // Silently process failed notifications without logging
    
    for (const notification of failedNotifications) {
      try {
        // Increment retry count (handle null case)
        const currentRetryCount = notification.retryCount || 0;
        
        await db
          .update(notifications)
          .set({
            retryCount: currentRetryCount + 1,
          })
          .where(eq(notifications.id, notification.id));
        
        // Resend the notification
        await sendNotification({
          type: notification.type as any,
          title: notification.title,
          message: notification.message,
          recipientId: notification.recipientId,
          relatedEntityId: notification.relatedEntityId,
          relatedEntityType: notification.relatedEntityType,
          deliveryMethod: notification.deliveryMethod as any,
          metadata: notification.metadata as any,
        });
        
        // Removed success log
      } catch (error) {
        console.error(`Error retrying notification ${notification.id}:`, error);
      }
    }
  } catch (error) {
    console.error('Error retrying failed notifications:', error);
  }
}

/**
 * Send a notification to a specific admin number when a new matrimonial profile is created
 * @param profile The newly created matrimonial profile
 */
export async function sendAdminNewProfileNotification(
  profile: MatrimonialProfile
): Promise<boolean> {
  try {
    // Admin phone number - hardcoded as requested
    const adminPhoneNumber = '9429427319';
    
    // Ensure the number is formatted correctly
    const formattedNumber = adminPhoneNumber.startsWith('+') 
      ? adminPhoneNumber 
      : `+91${adminPhoneNumber}`;
    
    // Create a message for the admin
    const message = `🆕 नया वैवाहिक प्रोफाइल बनाया गया है!\n\n`;
    const profileDetails = `प्रोफाइल ID: ${profile.uniqueId}\n`;
    const nameDetails = `नाम: ${profile.name}\n`;
    const genderDetails = `लिंग: ${profile.gender === 'M' ? 'पुरुष' : 'महिला'}\n`;
    const contactDetails = `संपर्क: ${profile.contact || 'उपलब्ध नहीं'}\n`;
    
    const fullMessage = message + profileDetails + nameDetails + genderDetails + contactDetails;
    
    // Send the message using the Twilio utility
    const result = await sendWhatsAppMessage(formattedNumber, fullMessage);
    
    if (result.success) {
      console.log(`Successfully sent admin notification to ${formattedNumber} for new profile ${profile.uniqueId}`);
      return true;
    } else {
      console.error(`Failed to send admin notification for new profile ${profile.uniqueId}:`, result.error);
      return false;
    }
  } catch (error) {
    console.error('Error sending admin notification for new matrimonial profile:', error);
    return false;
  }
}
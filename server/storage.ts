import { matrimonialProfiles, type MatrimonialProfile, type InsertMatrimonialProfile, type SearchMatrimonialProfile, type UpdateProfileVisibility, donors, type Donor, type SearchDonor, type InsertDonor, profileViews, type ProfileView, users, type User, systemSettings, type SystemSetting, members, type Member, type InsertMember, type SearchMember, whatsappBroadcasts, type WhatsappBroadcast, type InsertWhatsappBroadcast, notifications, type Notification, type InsertNotification, paymentTransactions, type PaymentTransaction, type InsertPaymentTransaction, type UpdatePaymentStatus, type UpdateProfileStatus, committeeMembers, type CommitteeMember, type InsertCommitteeMember, familyMembers, type FamilyMember, type InsertFamilyMember, boardStudents, type BoardStudent, type InsertBoardStudent } from "@shared/schema";
import { db } from "./db";
import { and, ilike, eq, between, or, sql, desc, count, lte, gte, asc, type SQL } from "drizzle-orm";
import { sendBroadcast, isTwilioConfigured } from './utils/twilio';
import { sendNotification, sendProfileCreationNotification, sendProfileApprovalNotification, sendProfileRejectionNotification, sendPaymentReceivedNotification, sendNewUserRegisteredNotification, sendNewMatrimonialProfileNotification } from './utils/notifications';

export interface IStorage {
  // Matrimonial Profile methods
  getMatrimonialProfiles(): Promise<MatrimonialProfile[]>;
  getMatrimonialProfile(id: number): Promise<MatrimonialProfile | undefined>;
  getMatrimonialProfilesByUserId(userId: number): Promise<MatrimonialProfile[]>;
  getMatrimonialProfilesByPaymentStatus(paymentStatus: string, limit?: number, offset?: number): Promise<{ profiles: MatrimonialProfile[], total: number }>;
  createMatrimonialProfile(profile: InsertMatrimonialProfile): Promise<MatrimonialProfile>;
  searchMatrimonialProfiles(criteria: SearchMatrimonialProfile): Promise<MatrimonialProfile[]>;
  updateProfilePhoto(id: number, photoUrl: string, isProfilePhoto?: boolean): Promise<MatrimonialProfile>;
  removeProfilePhoto(id: number): Promise<MatrimonialProfile>;
  updateMatrimonialProfile(id: number, profile: Partial<MatrimonialProfile>): Promise<MatrimonialProfile>;
  updateProfileVisibility(id: number, status: UpdateProfileVisibility): Promise<MatrimonialProfile>;
  updateProfileStatus(id: number, status: UpdateProfileStatus): Promise<MatrimonialProfile>;
  getAllProfiles(limit?: number, offset?: number, filters?: {
    name?: string;
    gender?: string;
    location?: string;
    maritalStatus?: string;
    visibilityStatus?: string;
    paymentStatus?: string;
    approvalStatus?: string;
  }): Promise<{ profiles: MatrimonialProfile[], total: number }>;
  getProfilesCount(): Promise<number>;
  
  // Payment related methods
  updateProfilePaymentStatus(id: number, status: UpdatePaymentStatus): Promise<MatrimonialProfile>;
  createPaymentTransaction(payment: InsertPaymentTransaction): Promise<PaymentTransaction>;
  getPaymentTransactionsByProfileId(profileId: number): Promise<PaymentTransaction[]>;
  updatePaymentTransaction(id: number, status: string, transactionId?: string): Promise<PaymentTransaction>;
  processPaymentWebhook(data: any): Promise<{success: boolean; message: string}>;
  
  // System settings methods
  getSystemSettingByKey(key: string): Promise<SystemSetting | undefined>;
  getAllSystemSettings(): Promise<SystemSetting[]>;
  updateSystemSetting(key: string, value: string, userId: number): Promise<SystemSetting>;
  
  // Blood Donor methods
  getDonors(): Promise<Donor[]>;
  searchDonors(criteria: SearchDonor): Promise<Donor[]>;
  createDonor(donor: InsertDonor): Promise<Donor>;
  createManyDonors(donors: InsertDonor[]): Promise<{ count: number }>;

  // Profile view methods
  getProfileViewCount(userId: number): Promise<number>;
  trackProfileView(userId: number, profileId: number): Promise<void>;
  getProfileViewLimit(userId?: number): Promise<number>;
  
  // Members methods
  getMembers(): Promise<Member[]>;
  getMember(id: number): Promise<Member | undefined>;
  createMember(member: InsertMember): Promise<Member>;
  createManyMembers(members: InsertMember[]): Promise<{ count: number }>;
  searchMembers(criteria: SearchMember): Promise<Member[]>;
  updateMember(id: number, member: Partial<Member>): Promise<Member>;
  
  // User methods
  getUserById(id: number): Promise<User | undefined>;
  getAllAdminUsers(): Promise<User[]>;
  updateUserRole(userId: number, role: string): Promise<User>;
  
  // WhatsApp Broadcast methods
  getWhatsappBroadcasts(): Promise<WhatsappBroadcast[]>;
  getWhatsappBroadcast(id: number): Promise<WhatsappBroadcast | undefined>;
  createWhatsappBroadcast(broadcast: InsertWhatsappBroadcast, userId: number): Promise<WhatsappBroadcast>;
  updateWhatsappBroadcast(id: number, broadcast: Partial<WhatsappBroadcast>): Promise<WhatsappBroadcast>;
  deleteWhatsappBroadcast(id: number): Promise<void>;
  sendWhatsappBroadcast(id: number): Promise<{ success: boolean; message: string }>;
  
  // Notification methods
  createNotification(notification: InsertNotification): Promise<Notification>;
  getNotifications(userId: number, limit?: number): Promise<Notification[]>;
  markNotificationAsRead(id: number): Promise<Notification>;
  
  // Committee Members methods
  getCommitteeMembers(): Promise<CommitteeMember[]>;
  getCommitteeMember(id: number): Promise<CommitteeMember | undefined>;
  createCommitteeMember(member: InsertCommitteeMember): Promise<CommitteeMember>;
  createManyCommitteeMembers(members: InsertCommitteeMember[]): Promise<{ count: number }>;
  updateCommitteeMember(id: number, member: Partial<CommitteeMember>): Promise<CommitteeMember>;
  deleteCommitteeMember(id: number): Promise<void>;

  // Family Tree methods
  getFamilyTreeByUserId(userId: number): Promise<FamilyMember[]>;
  createFamilyMember(member: InsertFamilyMember): Promise<FamilyMember>;
  updateFamilyMember(id: number, member: Partial<FamilyMember>): Promise<FamilyMember>;
  deleteFamilyMember(id: number): Promise<void>;
  
  // Board Students methods
  getBoardStudents(): Promise<BoardStudent[]>;
  createBoardStudent(student: InsertBoardStudent): Promise<BoardStudent>;
}

export class DatabaseStorage implements IStorage {
  // Payment-related methods implementation
  async updateProfilePaymentStatus(id: number, status: UpdatePaymentStatus): Promise<MatrimonialProfile> {
    try {
      const [existingProfile] = await db
        .select()
        .from(matrimonialProfiles)
        .where(eq(matrimonialProfiles.id, id));

      if (!existingProfile) {
        throw new Error(`Profile with ID ${id} not found`);
      }

      const [updated] = await db
        .update(matrimonialProfiles)
        .set({
          paymentStatus: status.paymentStatus,
          paymentReference: status.paymentReference || existingProfile.paymentReference,
          paymentDate: status.paymentStatus === 'paid' ? new Date() : existingProfile.paymentDate,
          paymentAmount: status.paymentAmount || existingProfile.paymentAmount,
          // Update the status field based on payment status
          status: status.paymentStatus === 'paid' || status.paymentStatus === 'verified' ? 'approved' : existingProfile.status, 
          // Automatically set the profile to visible and active when payment is verified or paid
          isVisible: status.paymentStatus === 'paid' || status.paymentStatus === 'verified' ? true : existingProfile.isVisible,
          isActive: status.paymentStatus === 'paid' || status.paymentStatus === 'verified' ? true : existingProfile.isActive,
          updatedAt: new Date()
        })
        .where(eq(matrimonialProfiles.id, id))
        .returning();

      // If payment is marked as paid or verified, update the user role to 'matrimonial'
      if ((status.paymentStatus === 'paid' || status.paymentStatus === 'verified') && existingProfile.userId) {
        // Get the user associated with this profile
        const [user] = await db
          .select()
          .from(users)
          .where(eq(users.id, existingProfile.userId));
        
        if (user) {
          // Update user role to 'matrimonial'
          await this.updateUserRole(user.id, 'matrimonial');
          
          // Send payment received notification
          await sendPaymentReceivedNotification(existingProfile.userId, id);
        }
      }

      return updated;
    } catch (error) {
      console.error('Error updating profile payment status:', error);
      throw error;
    }
  }

  async createPaymentTransaction(payment: InsertPaymentTransaction): Promise<PaymentTransaction> {
    try {
      const referenceNumber = `PAY-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
      
      const [created] = await db
        .insert(paymentTransactions)
        .values({
          ...payment,
          referenceNumber,
          createdAt: new Date(),
          updatedAt: new Date()
        })
        .returning();

      return created;
    } catch (error) {
      console.error('Error creating payment transaction:', error);
      throw error;
    }
  }

  async getPaymentTransactionsByProfileId(profileId: number): Promise<PaymentTransaction[]> {
    return await db
      .select()
      .from(paymentTransactions)
      .where(eq(paymentTransactions.profileId, profileId))
      .orderBy(desc(paymentTransactions.createdAt));
  }

  async updatePaymentTransaction(id: number, status: string, transactionId?: string): Promise<PaymentTransaction> {
    const updateData: Partial<PaymentTransaction> = {
      status,
      updatedAt: new Date()
    };

    if (transactionId) {
      updateData.transactionId = transactionId;
    }

    const [updated] = await db
      .update(paymentTransactions)
      .set(updateData)
      .where(eq(paymentTransactions.id, id))
      .returning();

    return updated;
  }

  async processPaymentWebhook(data: any): Promise<{success: boolean; message: string}> {
    try {
      // Extract data from webhook payload
      const { referenceNumber, transactionId, status } = data;
      
      if (!referenceNumber) {
        return { success: false, message: 'Missing reference number' };
      }
      
      // Find the payment transaction with this reference number
      const [transaction] = await db
        .select()
        .from(paymentTransactions)
        .where(eq(paymentTransactions.referenceNumber, referenceNumber));
        
      if (!transaction) {
        return { success: false, message: `Transaction with reference ${referenceNumber} not found` };
      }
      
      // Update the transaction status
      await this.updatePaymentTransaction(
        transaction.id, 
        status === 'success' ? 'completed' : 'failed',
        transactionId
      );
      
      // If payment is successful, update the matrimonial profile status
      if (status === 'success' && transaction.profileId) {
        // Update payment status and automatically approve the profile
        await this.updateProfilePaymentStatus(transaction.profileId, { 
          paymentStatus: 'paid',
          paymentReference: referenceNumber
        });
        
        // Get the profile to check if we need to send notifications
        const profile = await this.getMatrimonialProfile(transaction.profileId);
        
        if (profile && profile.userId) {
          // Send notification to user
          await sendPaymentReceivedNotification(profile.userId, profile.id);
          
          // Create an additional notification about profile approval
          await this.createNotification({
            type: 'profile_approved',
            title: 'Profile Approved',
            message: 'Your matrimonial profile has been automatically approved after successful payment.',
            recipientId: profile.userId,
            relatedEntityId: profile.id,
            relatedEntityType: 'matrimonial_profile',
            deliveryMethod: 'in_app'
          });
        }
      }
      
      return { 
        success: true, 
        message: `Payment ${status === 'success' ? 'processed successfully' : 'marked as failed'}` 
      };
    } catch (error) {
      console.error('Error processing payment webhook:', error);
      return { success: false, message: `Error processing payment: ${error.message}` };
    }
  }
  
  async updateUserRole(userId: number, role: string): Promise<User> {
    const [updated] = await db
      .update(users)
      .set({
        role
      })
      .where(eq(users.id, userId))
      .returning();
    return updated;
  }
  async getMatrimonialProfiles(): Promise<MatrimonialProfile[]> {
    return await db
      .select()
      .from(matrimonialProfiles)
      .where(
        and(
          eq(matrimonialProfiles.isVisible, true),
          eq(matrimonialProfiles.isActive, true),
          eq(matrimonialProfiles.status, 'approved')
        )
      )
      .orderBy(desc(matrimonialProfiles.createdAt));
  }

  async getMatrimonialProfile(id: number): Promise<MatrimonialProfile | undefined> {
    const [profile] = await db
      .select()
      .from(matrimonialProfiles)
      .where(eq(matrimonialProfiles.id, id));
    return profile;
  }
  
  async getMatrimonialProfilesByPaymentStatus(paymentStatus: string, limit?: number, offset?: number): Promise<{ profiles: MatrimonialProfile[], total: number }> {
    try {
      const defaultLimit = limit || 5;
      const defaultOffset = offset || 0;
      
      console.log(`Fetching profiles with payment status: ${paymentStatus}, limit: ${defaultLimit}, offset: ${defaultOffset}`);
      
      // Get total count
      const totalResult = await db
        .select({ count: count() })
        .from(matrimonialProfiles)
        .where(eq(matrimonialProfiles.paymentStatus, paymentStatus));
      
      const total = totalResult[0].count;
      
      // Get paginated profiles
      const profiles = await db
        .select()
        .from(matrimonialProfiles)
        .where(eq(matrimonialProfiles.paymentStatus, paymentStatus))
        .orderBy(desc(matrimonialProfiles.id)) // Use ID for faster sorting
        .limit(defaultLimit)
        .offset(defaultOffset);
      
      return { profiles, total };
    } catch (error) {
      console.error(`Error getting matrimonial profiles by payment status ${paymentStatus}:`, error);
      throw error;
    }
  }
  
  async getMatrimonialProfilesByUserId(userId: number): Promise<MatrimonialProfile[]> {
    return await db
      .select()
      .from(matrimonialProfiles)
      .where(eq(matrimonialProfiles.userId, userId))
      .orderBy(desc(matrimonialProfiles.createdAt));
  }

  async createMatrimonialProfile(profile: InsertMatrimonialProfile): Promise<MatrimonialProfile> {
    try {
      const formattedProfile = {
        ...profile,
        birthDate: Object.prototype.toString.call(profile.birthDate) === '[object Date]'
          ? (profile.birthDate as Date).toISOString().split('T')[0]
          : profile.birthDate,
        isVisible: false, // All new profiles start as hidden
        createdAt: new Date(),
        updatedAt: new Date(),
        status: 'pending', // Default status is pending
        uniqueId: `MP${Math.random().toString(36).substring(2, 8).toUpperCase()}` // Generate unique ID
      };

      const [created] = await db
        .insert(matrimonialProfiles)
        .values([formattedProfile])
        .returning();
      return created;
    } catch (error: any) {
      if (error.code === '23505') {
        if (error.constraint === 'matrimonial_profiles_email_key') {
          throw new Error('Email address is already registered');
        }
        if (error.constraint === 'matrimonial_profiles_contact_key') {
          throw new Error('Contact number is already registered');
        }
        if (error.constraint === 'matrimonial_profiles_unique_id_key') {
          throw new Error('Please try again, unique ID generation failed');
        }
      }
      throw error;
    }
  }

  async searchMatrimonialProfiles(criteria: SearchMatrimonialProfile, limit?: number, offset?: number, userGender?: string): Promise<MatrimonialProfile[]> {
    console.log("Search matrimonial profiles with criteria:", JSON.stringify(criteria), "userGender:", userGender);
    
    // Start performance tracking
    const startTime = Date.now();
    
    // Include all visible and active profiles - most are in pending status
    const conditions = [
      eq(matrimonialProfiles.isVisible, true),
      eq(matrimonialProfiles.isActive, true)
    ];

    // Add gender-based filtering: show opposite gender profiles only
    if (userGender && (userGender === 'M' || userGender === 'F')) {
      const oppositeGender = userGender === 'M' ? 'F' : 'M';
      conditions.push(eq(matrimonialProfiles.gender, oppositeGender));
      console.log(`Filtering profiles: User is ${userGender}, showing ${oppositeGender} profiles`);
    }

    // Add name filter with better performance
    if (criteria.name && criteria.name.trim() !== '') {
      const name = criteria.name.trim();
      // Use exact match first for better performance, then fallback to partial match
      conditions.push(
        or(
          eq(matrimonialProfiles.name, name),
          ilike(matrimonialProfiles.name, `%${name}%`)
        )
      );
    }

    // Add mobile number (contact) filter - exact match for better performance
    if (criteria.contact && criteria.contact.trim() !== '') {
      const contact = criteria.contact.trim();
      conditions.push(
        or(
          eq(matrimonialProfiles.contact, contact),
          ilike(matrimonialProfiles.contact, `%${contact}%`)
        )
      );
    }

    if (criteria.gender) {
      conditions.push(eq(matrimonialProfiles.gender, criteria.gender));
    }

    if (criteria.location) {
      conditions.push(ilike(matrimonialProfiles.location, `%${criteria.location}%`));
    }

    if (criteria.maritalStatus) {
      conditions.push(eq(matrimonialProfiles.maritalStatus, criteria.maritalStatus));
    }

    if (criteria.education) {
      conditions.push(ilike(matrimonialProfiles.education, `%${criteria.education}%`));
    }

    if (criteria.nativePlace) {
      conditions.push(ilike(matrimonialProfiles.nativePlace, `%${criteria.nativePlace}%`));
    }

    if (criteria.mosarPlace) {
      conditions.push(ilike(matrimonialProfiles.mosarPlace, `%${criteria.mosarPlace}%`));
    }

    // Optimized age range filter
    if (criteria.ageRange) {
      const currentDate = new Date();
      const currentYear = currentDate.getFullYear();
      
      if (criteria.ageRange.min !== undefined) {
        const maxBirthYear = currentYear - criteria.ageRange.min;
        const maxBirthDate = new Date(maxBirthYear, 11, 31); // End of year for better range
        const maxDateStr = maxBirthDate.toISOString().split('T')[0];
        conditions.push(lte(matrimonialProfiles.birthDate, maxDateStr));
      }
      
      if (criteria.ageRange.max !== undefined) {
        const minBirthYear = currentYear - criteria.ageRange.max;
        const minBirthDate = new Date(minBirthYear, 0, 1); // Start of year for better range
        const minDateStr = minBirthDate.toISOString().split('T')[0];
        conditions.push(gte(matrimonialProfiles.birthDate, minDateStr));
      }
    }

    // Highly optimized query: Only select minimal fields for cards to reduce data transfer
    let query = db
      .select({
        id: matrimonialProfiles.id,
        uniqueId: matrimonialProfiles.uniqueId,
        name: matrimonialProfiles.name,
        birthDate: matrimonialProfiles.birthDate,
        gender: matrimonialProfiles.gender,
        maritalStatus: matrimonialProfiles.maritalStatus,
        location: matrimonialProfiles.location,
        education: matrimonialProfiles.education,
        occupation: matrimonialProfiles.occupation,
        about: matrimonialProfiles.about,
        profilePhoto: matrimonialProfiles.profilePhoto,
        userId: matrimonialProfiles.userId,
        status: matrimonialProfiles.status,
        paymentStatus: matrimonialProfiles.paymentStatus,
        createdAt: matrimonialProfiles.createdAt
      })
      .from(matrimonialProfiles)
      .where(and(...conditions))
      .orderBy(desc(matrimonialProfiles.createdAt));
    
    // Add pagination - always use it to prevent large result sets
    const effectiveLimit = limit || 6;
    const effectiveOffset = offset || 0;
    
    query = query.limit(effectiveLimit).offset(effectiveOffset);
    
    const results = await query;
    
    // Log performance metrics
    const endTime = Date.now();
    const duration = endTime - startTime;
    console.log(`Search completed in ${duration}ms, returned ${results.length} profiles (limit: ${effectiveLimit}, offset: ${effectiveOffset})`);
    
    return results;
  }

  async updateProfilePhoto(id: number, photoUrl: string, isProfilePhoto: boolean = false): Promise<MatrimonialProfile> {
    const [updated] = await db
      .update(matrimonialProfiles)
      .set(
        isProfilePhoto
          ? { profilePhoto: photoUrl }
          : { photos: sql`array_append(${matrimonialProfiles.photos}, ${photoUrl})` }
      )
      .where(eq(matrimonialProfiles.id, id))
      .returning();
    return updated;
  }

  async removeProfilePhoto(id: number): Promise<MatrimonialProfile> {
    const [updated] = await db
      .update(matrimonialProfiles)
      .set({
        profilePhoto: null,
        updatedAt: new Date()
      })
      .where(eq(matrimonialProfiles.id, id))
      .returning();
    return updated;
  }

  async updateMatrimonialProfile(id: number, profile: Partial<MatrimonialProfile>): Promise<MatrimonialProfile> {
    // Handle birthDate with robust date conversion
    const formattedProfile = {...profile};
    
    console.log("updateMatrimonialProfile called with data:", JSON.stringify(profile, null, 2));
    
    if (profile.birthDate) {
      console.log("Processing birthDate:", profile.birthDate, "Type:", typeof profile.birthDate);
      
      // Handle different types of date inputs
      if (Object.prototype.toString.call(profile.birthDate) === '[object Date]') {
        // Already a Date object
        console.log("birthDate is a Date object");
        formattedProfile.birthDate = (profile.birthDate as Date).toISOString().split('T')[0];
      } else if (typeof profile.birthDate === 'string') {
        // String input - convert to Date first, then format
        console.log("birthDate is a string, attempting conversion");
        const dateObj = new Date(profile.birthDate);
        if (!isNaN(dateObj.getTime())) {
          console.log("Successfully converted string to date");
          formattedProfile.birthDate = dateObj.toISOString().split('T')[0];
        } else {
          // Invalid date string - keep as is or handle differently
          console.warn(`Invalid date string received: ${profile.birthDate}`);
          delete formattedProfile.birthDate; // Remove invalid date
        }
      } else {
        // Some other format - try to handle it
        console.log("birthDate is neither Date nor string, attempting conversion from:", profile.birthDate);
        try {
          const dateObj = new Date(profile.birthDate as any);
          if (!isNaN(dateObj.getTime())) {
            formattedProfile.birthDate = dateObj.toISOString().split('T')[0];
          } else {
            console.warn("Failed to convert birthDate, removing from update");
            delete formattedProfile.birthDate;
          }
        } catch (error) {
          console.error("Error converting birthDate:", error);
          delete formattedProfile.birthDate;
        }
      }
    }
    
    console.log("Final formatted profile for DB update:", JSON.stringify(formattedProfile, null, 2));
    
    // Remove any timestamp fields that shouldn't be manually set
    const {createdAt, updatedAt, ...cleanProfile} = formattedProfile as any;
    
    const [updated] = await db
      .update(matrimonialProfiles)
      .set({
        ...cleanProfile,
        updatedAt: new Date()
      })
      .where(eq(matrimonialProfiles.id, id))
      .returning();
    return updated;
  }

  async updateProfileVisibility(id: number, status: UpdateProfileVisibility): Promise<MatrimonialProfile> {
    try {
      const [existingProfile] = await db
        .select()
        .from(matrimonialProfiles)
        .where(eq(matrimonialProfiles.id, id));

      if (!existingProfile) {
        throw new Error(`Profile with ID ${id} not found`);
      }

      const [updated] = await db
        .update(matrimonialProfiles)
        .set({
          isVisible: status.isVisible,
          updatedAt: new Date()
        })
        .where(eq(matrimonialProfiles.id, id))
        .returning();

      return updated;
    } catch (error) {
      console.error('Error updating profile visibility:', error);
      throw error;
    }
  }

  async updateProfileStatus(id: number, status: UpdateProfileStatus): Promise<MatrimonialProfile> {
    try {
      const [existingProfile] = await db
        .select()
        .from(matrimonialProfiles)
        .where(eq(matrimonialProfiles.id, id));

      if (!existingProfile) {
        throw new Error(`Profile with ID ${id} not found`);
      }

      // Prepare update data
      const updateData: Partial<MatrimonialProfile> = {
        status: status.status,
        updatedAt: new Date()
      };
      
      // Add admin comment if provided
      if (status.adminComment) {
        updateData.adminComment = status.adminComment;
      }
      
      // Set visibility based on provided visibility or default behavior
      if (status.isVisible !== undefined) {
        updateData.isVisible = status.isVisible;
      } else if (status.status === 'approved') {
        // If status is approved and visibility not explicitly set, make profile visible
        updateData.isVisible = true;
      }

      const [updated] = await db
        .update(matrimonialProfiles)
        .set(updateData)
        .where(eq(matrimonialProfiles.id, id))
        .returning();

      // If profile is approved and has a userId, send notification
      if (status.status === 'approved' && existingProfile.userId) {
        await this.createNotification({
          type: 'matrimonial_profile_approved',
          title: 'Profile Approved',
          message: 'Your matrimonial profile has been approved by an administrator.',
          recipientId: existingProfile.userId,
          relatedEntityId: id,
          relatedEntityType: 'matrimonial_profile',
          deliveryMethod: 'in_app'
        });
        
        // Also try to send a WhatsApp notification
        await sendProfileApprovalNotification(existingProfile.userId, id);
      }
      
      // If profile is rejected and has a userId, send rejection notification
      if (status.status === 'rejected' && existingProfile.userId) {
        await this.createNotification({
          type: 'matrimonial_profile_rejected',
          title: 'Profile Rejected',
          message: `Your matrimonial profile has been rejected. ${status.adminComment ? 'Reason: ' + status.adminComment : ''}`,
          recipientId: existingProfile.userId,
          relatedEntityId: id,
          relatedEntityType: 'matrimonial_profile',
          deliveryMethod: 'in_app'
        });
        
        // Also try to send a WhatsApp notification
        await sendProfileRejectionNotification(existingProfile.userId, id, status.adminComment);
      }

      return updated;
    } catch (error) {
      console.error('Error updating profile status:', error);
      throw error;
    }
  }

  async getAllProfiles(limit?: number, offset?: number, filters?: {
    name?: string;
    gender?: string;
    location?: string;
    maritalStatus?: string;
    visibilityStatus?: string;
    paymentStatus?: string;
    approvalStatus?: string;
  }): Promise<{ profiles: MatrimonialProfile[], total: number }> {
    // For performance with growing user base, default to limited results
    const defaultLimit = limit || 5;
    const defaultOffset = offset || 0;
    
    console.log(`Fetching profiles with limit: ${defaultLimit}, offset: ${defaultOffset}, filters:`, filters);
    
    // Build dynamic WHERE conditions for server-side filtering
    const conditions: SQL[] = [];
    
    if (filters?.name) {
      conditions.push(ilike(matrimonialProfiles.name, `%${filters.name}%`));
    }
    
    if (filters?.gender && filters.gender !== 'all') {
      conditions.push(eq(matrimonialProfiles.gender, filters.gender));
    }
    
    if (filters?.location) {
      conditions.push(ilike(matrimonialProfiles.location, `%${filters.location}%`));
    }
    
    if (filters?.maritalStatus && filters.maritalStatus !== 'all') {
      conditions.push(eq(matrimonialProfiles.maritalStatus, filters.maritalStatus));
    }
    
    if (filters?.visibilityStatus && filters.visibilityStatus !== 'all') {
      if (filters.visibilityStatus === 'visible') {
        conditions.push(eq(matrimonialProfiles.isVisible, true));
      } else if (filters.visibilityStatus === 'hidden') {
        conditions.push(eq(matrimonialProfiles.isVisible, false));
      }
    }
    
    if (filters?.paymentStatus && filters.paymentStatus !== 'all') {
      conditions.push(eq(matrimonialProfiles.paymentStatus, filters.paymentStatus));
    }
    
    if (filters?.approvalStatus && filters.approvalStatus !== 'all') {
      if (filters.approvalStatus === 'approved') {
        conditions.push(eq(matrimonialProfiles.isApproved, true));
      } else if (filters.approvalStatus === 'rejected') {
        conditions.push(eq(matrimonialProfiles.isRejected, true));
      } else if (filters.approvalStatus === 'pending') {
        conditions.push(eq(matrimonialProfiles.isPending, true));
      }
    }
    
    // Build the WHERE clause
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    
    // Get total count with filters
    const totalResult = await db
      .select({ count: count() })
      .from(matrimonialProfiles)
      .where(whereClause);
    
    const total = totalResult[0].count;
    
    // Get paginated results with filters - use full select for now
    const profilesQuery = db
      .select()
      .from(matrimonialProfiles)
      .where(whereClause)
      .orderBy(desc(matrimonialProfiles.id)) // Use ID for faster sorting
      .limit(defaultLimit)
      .offset(defaultOffset);
    
    const profiles = await profilesQuery;
    
    return { profiles, total };
  }

  async getProfilesCount(): Promise<number> {
    const result = await db
      .select({ count: count() })
      .from(matrimonialProfiles);
    return result[0].count;
  }

  // Adding blood donor methods
  async getDonors(): Promise<Donor[]> {
    return await db
      .select()
      .from(donors)
      .where(eq(donors.isActive, true))
      .orderBy(desc(donors.id));
  }

  async searchDonors(criteria: SearchDonor): Promise<Donor[]> {
    const conditions = [eq(donors.isActive, true)];

    if (criteria.bloodType) {
      conditions.push(eq(donors.bloodType, criteria.bloodType));
    }

    if (criteria.location) {
      // Using unaccent function to handle accent-insensitive search if available
      try {
        // First attempt with regular ILIKE for better Gujarati support
        conditions.push(ilike(donors.location, `%${criteria.location}%`));
      } catch (error) {
        console.error("Error in location search:", error);
        // Fallback to basic equality if ilike fails
        conditions.push(eq(donors.location, criteria.location));
      }
    }

    if (criteria.name) {
      try {
        // Use ilike for case-insensitive search that supports international characters
        conditions.push(ilike(donors.name, `%${criteria.name}%`));
      } catch (error) {
        console.error("Error in name search:", error);
        // Fallback to basic equality if ilike fails
        conditions.push(eq(donors.name, criteria.name));
      }
    }

    if (criteria.sex) {
      conditions.push(eq(donors.sex, criteria.sex));
    }

    // For age range filtering, we would ideally convert age text to a number
    // but since our age is stored as text, we'll skip this for now
    // This could be improved in the future by adding proper age columns

    console.log('Searching donors with criteria:', JSON.stringify(criteria));

    // Debug to check SQL generation
    const query = db
      .select()
      .from(donors)
      .where(and(...conditions))
      .orderBy(desc(donors.id));
      
    console.log('Generated query:', query.toSQL());

    return await query;
  }

  async createDonor(donor: InsertDonor): Promise<Donor> {
    // Ensure lastDonation is properly handled
    const processedDonor = {
      ...donor,
      lastDonation: donor.lastDonation || null
    };
    
    const [created] = await db
      .insert(donors)
      .values(processedDonor)
      .returning();
    return created;
  }

  async createManyDonors(donorsList: InsertDonor[]): Promise<{ count: number }> {
    // Process each donor object to ensure proper format
    const processedDonors = donorsList.map(donor => ({
      ...donor,
      lastDonation: donor.lastDonation || null
    }));
    
    const result = await db
      .insert(donors)
      .values(processedDonors)
      .returning();
    return { count: result.length };
  }

  async getProfileViewCount(userId: number): Promise<number> {
    // Count distinct profiles viewed by this user
    const result = await db
      .select({ 
        distinctCount: sql`COUNT(DISTINCT ${profileViews.profileId})` 
      })
      .from(profileViews)
      .where(eq(profileViews.userId, userId));

    return Number(result[0].distinctCount) || 0;
  }

  async trackProfileView(userId: number, profileId: number): Promise<void> {
    // Check if this user has already viewed this profile
    const [existingView] = await db
      .select()
      .from(profileViews)
      .where(
        and(
          eq(profileViews.userId, userId),
          eq(profileViews.profileId, profileId)
        )
      );

    // Only insert if this is the first time viewing this profile
    if (!existingView) {
      await db
        .insert(profileViews)
        .values({
          userId,
          profileId,
        });
    }
  }

  async getProfileViewLimit(userId?: number): Promise<number> {
    if (userId) {
      // First try to get user-specific limit
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.id, userId));

      if (user?.profileViewLimit !== null && user?.profileViewLimit !== undefined) {
        // If user has a specific limit set, always use it
        return user.profileViewLimit;
      }
    }

    // Only fallback to global setting if no user-specific limit exists
    const [setting] = await db
      .select()
      .from(systemSettings)
      .where(eq(systemSettings.key, 'profile_view_limit'));
    return setting ? parseInt(setting.value) : 3; // Default limit is 3
  }
  
  async getSystemSettingByKey(key: string): Promise<SystemSetting | undefined> {
    const [setting] = await db
      .select()
      .from(systemSettings)
      .where(eq(systemSettings.key, key));
    return setting;
  }
  
  async getAllSystemSettings(): Promise<SystemSetting[]> {
    return await db
      .select()
      .from(systemSettings)
      .orderBy(systemSettings.key);
  }
  
  async updateSystemSetting(key: string, value: string, userId: number): Promise<SystemSetting> {
    const [existingSetting] = await db
      .select()
      .from(systemSettings)
      .where(eq(systemSettings.key, key));
    
    if (existingSetting) {
      // Update existing setting
      const [updated] = await db
        .update(systemSettings)
        .set({ 
          value,
          updatedAt: new Date(),
          updatedBy: userId
        })
        .where(eq(systemSettings.key, key))
        .returning();
      return updated;
    } else {
      // Create new setting
      const [newSetting] = await db
        .insert(systemSettings)
        .values({
          key,
          value,
          updatedBy: userId
        })
        .returning();
      return newSetting;
    }
  }

  // Member methods implementation
  async getMembers(): Promise<Member[]> {
    return await db
      .select()
      .from(members)
      .orderBy(members.serialNumber);
  }

  async getMember(id: number): Promise<Member | undefined> {
    const [member] = await db
      .select()
      .from(members)
      .where(eq(members.id, id));
    return member;
  }

  async createMember(member: InsertMember): Promise<Member> {
    try {
      // Find the maximum serialNumber in the database
      const result = await db
        .select({ maxSerial: sql`MAX(${members.serialNumber})` })
        .from(members);
      
      const maxSerialNumber = Number(result[0].maxSerial) || 0;
      const newSerialNumber = maxSerialNumber + 1;
      
      // Use the generated serialNumber
      const [created] = await db
        .insert(members)
        .values({
          ...member,
          serialNumber: newSerialNumber,
          createdAt: new Date()
        })
        .returning();
        
      return created;
    } catch (error: any) {
      if (error.code === '23505' && error.constraint === 'members_serial_number_key') {
        throw new Error('Member with this serial number already exists');
      }
      throw error;
    }
  }

  async createManyMembers(membersList: InsertMember[]): Promise<{ count: number }> {
    try {
      const formattedMembers = membersList.map(member => ({
        ...member,
        createdAt: new Date()
      }));
      
      const result = await db
        .insert(members)
        .values(formattedMembers)
        .onConflictDoNothing() // Skip existing serial numbers
        .returning();
      
      return { count: result.length };
    } catch (error) {
      console.error('Error creating many members:', error);
      throw error;
    }
  }

  async searchMembers(criteria: SearchMember): Promise<Member[]> {
    const conditions: SQL<unknown>[] = [];

    if (criteria.name) {
      conditions.push(ilike(members.name, `%${criteria.name}%`));
    }

    if (criteria.village) {
      conditions.push(ilike(members.village, `%${criteria.village}%`));
    }

    if (criteria.taluka) {
      conditions.push(ilike(members.taluka, `%${criteria.taluka}%`));
    }

    if (criteria.pincode) {
      conditions.push(ilike(members.pincode, `%${criteria.pincode}%`));
    }

    return await db
      .select()
      .from(members)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(members.serialNumber);
  }

  async updateMember(id: number, member: Partial<Member>): Promise<Member> {
    const [updated] = await db
      .update(members)
      .set({
        ...member
      })
      .where(eq(members.id, id))
      .returning();
    return updated;
  }
  
  // WhatsApp Broadcast methods implementation
  async getWhatsappBroadcasts(): Promise<WhatsappBroadcast[]> {
    return await db
      .select()
      .from(whatsappBroadcasts)
      .orderBy(desc(whatsappBroadcasts.createdAt));
  }
  
  async getWhatsappBroadcast(id: number): Promise<WhatsappBroadcast | undefined> {
    const [broadcast] = await db
      .select()
      .from(whatsappBroadcasts)
      .where(eq(whatsappBroadcasts.id, id));
    return broadcast;
  }
  
  async createWhatsappBroadcast(broadcast: InsertWhatsappBroadcast, userId: number): Promise<WhatsappBroadcast> {
    try {
      // Calculate total recipients based on filter criteria
      let totalRecipients = 0;
      
      if (broadcast.recipientType === 'all') {
        // Count all members with mobile numbers
        const result = await db
          .select({ count: sql`COUNT(*)` })
          .from(members)
          .where(sql`${members.mobileNumber} IS NOT NULL`);
        totalRecipients = Number(result[0].count) || 0;
      } else if (broadcast.filterCriteria) {
        // Apply filters to count recipients
        const conditions: SQL<unknown>[] = [sql`${members.mobileNumber} IS NOT NULL`];
        
        const typedFilterCriteria = broadcast.filterCriteria as { village?: string; taluka?: string; district?: string };
        
        if (typedFilterCriteria.village) {
          conditions.push(ilike(members.village, `%${typedFilterCriteria.village}%`));
        }
        
        if (typedFilterCriteria.taluka) {
          conditions.push(ilike(members.taluka, `%${typedFilterCriteria.taluka}%`));
        }
        
        if (typedFilterCriteria.district) {
          conditions.push(ilike(members.district, `%${typedFilterCriteria.district}%`));
        }
        
        const result = await db
          .select({ count: sql`COUNT(*)` })
          .from(members)
          .where(and(...conditions));
        totalRecipients = Number(result[0].count) || 0;
      }
      
      // Insert the broadcast with total recipients count
      const [created] = await db
        .insert(whatsappBroadcasts)
        .values({
          title: broadcast.title,
          message: broadcast.message,
          scheduledFor: broadcast.scheduledFor,
          status: broadcast.scheduledFor ? 'scheduled' : 'draft',
          recipientType: broadcast.recipientType || 'all',
          filterCriteria: broadcast.filterCriteria || null,
          createdAt: new Date(),
          createdBy: userId,
          totalRecipients,
          successCount: 0,
          failureCount: 0
        })
        .returning();
      
      return created;
    } catch (error) {
      console.error('Error creating WhatsApp broadcast:', error);
      throw error;
    }
  }
  
  async updateWhatsappBroadcast(id: number, broadcast: Partial<WhatsappBroadcast>): Promise<WhatsappBroadcast> {
    try {
      // Recalculate total recipients if filter criteria changed
      let updateValues: Partial<WhatsappBroadcast> = {
        ...broadcast
      };
      
      if (broadcast.recipientType === 'all' || broadcast.filterCriteria) {
        let totalRecipients = 0;
        
        if (broadcast.recipientType === 'all') {
          // Count all members with mobile numbers
          const result = await db
            .select({ count: sql`COUNT(*)` })
            .from(members)
            .where(sql`${members.mobileNumber} IS NOT NULL`);
          totalRecipients = Number(result[0].count) || 0;
        } else if (broadcast.filterCriteria) {
          // Apply filters to count recipients
          const conditions: SQL<unknown>[] = [sql`${members.mobileNumber} IS NOT NULL`];
          
          const typedFilterCriteria = broadcast.filterCriteria as { village?: string; taluka?: string; district?: string };
          
          if (typedFilterCriteria.village) {
            conditions.push(ilike(members.village || '', `%${typedFilterCriteria.village}%`));
          }
          
          if (typedFilterCriteria.taluka) {
            conditions.push(ilike(members.taluka || '', `%${typedFilterCriteria.taluka}%`));
          }
          
          if (typedFilterCriteria.district) {
            conditions.push(ilike(members.district || '', `%${typedFilterCriteria.district}%`));
          }
          
          const result = await db
            .select({ count: sql`COUNT(*)` })
            .from(members)
            .where(and(...conditions));
          totalRecipients = Number(result[0].count) || 0;
        }
        
        updateValues.totalRecipients = totalRecipients;
      }
      
      // Update status if scheduledFor is changed
      if (broadcast.scheduledFor) {
        updateValues.status = 'scheduled';
      }
      
      const [updated] = await db
        .update(whatsappBroadcasts)
        .set(updateValues)
        .where(eq(whatsappBroadcasts.id, id))
        .returning();
      
      return updated;
    } catch (error) {
      console.error('Error updating WhatsApp broadcast:', error);
      throw error;
    }
  }
  
  async deleteWhatsappBroadcast(id: number): Promise<void> {
    await db
      .delete(whatsappBroadcasts)
      .where(eq(whatsappBroadcasts.id, id));
  }
  
  // User methods implementation
  async getUserById(id: number): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, id));
    return user;
  }
  
  async getAllAdminUsers(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(eq(users.role, 'admin'));
  }
  
  // Notification methods implementation
  async createNotification(notification: InsertNotification): Promise<Notification> {
    try {
      const [created] = await db
        .insert(notifications)
        .values({
          ...notification,
          status: 'pending',
          createdAt: new Date(),
          isRead: false,
          retryCount: 0
        })
        .returning();
      return created;
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  }
  
  async getNotifications(userId: number, limit: number = 50): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.recipientId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(limit);
  }
  
  async markNotificationAsRead(id: number): Promise<Notification> {
    const [updated] = await db
      .update(notifications)
      .set({
        isRead: true
      })
      .where(eq(notifications.id, id))
      .returning();
    return updated;
  }
  
  async sendWhatsappBroadcast(id: number): Promise<{ success: boolean; message: string }> {
    try {
      // Get the broadcast information
      const [broadcast] = await db
        .select()
        .from(whatsappBroadcasts)
        .where(eq(whatsappBroadcasts.id, id));
      
      if (!broadcast) {
        return { success: false, message: 'Broadcast not found' };
      }
      
      // Check if broadcast is already sent
      if (broadcast.status === 'sent') {
        return { success: false, message: 'Broadcast already sent' };
      }
      
      // First check if Twilio is configured
      if (!isTwilioConfigured) {
        return { success: false, message: 'Twilio is not configured. Please check your environment variables.' };
      }
      
      // Get the recipients based on filters
      let recipientsQuery = db
        .select()
        .from(members)
        .where(sql`${members.mobileNumber} IS NOT NULL`);
      
      if (broadcast.recipientType === 'filtered' && broadcast.filterCriteria) {
        const conditions: SQL<unknown>[] = [sql`${members.mobileNumber} IS NOT NULL`];
        
        const typedFilterCriteria = broadcast.filterCriteria as { village?: string; taluka?: string; district?: string };
        
        if (typedFilterCriteria.village) {
          conditions.push(ilike(members.village, `%${typedFilterCriteria.village}%`));
        }
        
        if (typedFilterCriteria.taluka) {
          conditions.push(ilike(members.taluka, `%${typedFilterCriteria.taluka}%`));
        }
        
        if (typedFilterCriteria.district) {
          conditions.push(ilike(members.district, `%${typedFilterCriteria.district}%`));
        }
        
        if (conditions.length > 1) { // More than just the mobile number check
          recipientsQuery = db
            .select()
            .from(members)
            .where(and(...conditions));
        }
      }
      
      const recipients = await recipientsQuery;
      
      // Actually send the messages using Twilio
      console.log(`Sending message "${broadcast.message}" to ${recipients.length} recipients via Twilio WhatsApp API`);
      
      // Update broadcast status to processing
      try {
        await db
          .update(whatsappBroadcasts)
          .set({
            status: 'processing'
          })
          .where(eq(whatsappBroadcasts.id, id));
      } catch (err) {
        console.error('Error updating broadcast status to processing:', err);
      }
      
      // Send the broadcast to all recipients
      const broadcastResult = await sendBroadcast(recipients, broadcast.message);
      
      // Update the broadcast record with results
      let updated;
      try {
        const result = await db
          .update(whatsappBroadcasts)
          .set({
            status: broadcastResult.failedCount > 0 ? 
              (broadcastResult.successCount > 0 ? 'partial' : 'failed') : 
              'sent',
            sentAt: new Date(),
            successCount: broadcastResult.successCount,
            failureCount: broadcastResult.failedCount
          })
          .where(eq(whatsappBroadcasts.id, id))
          .returning();
        
        updated = result[0];
      } catch (err) {
        console.error('Error updating broadcast with results:', err);
      }
      
      return { 
        success: true, 
        message: `Broadcast sent to ${broadcastResult.successCount} recipients. Failed: ${broadcastResult.failedCount}` 
      };
    } catch (error) {
      console.error('Error sending WhatsApp broadcast:', error);
      
      // Update broadcast as failed
      try {
        await db
          .update(whatsappBroadcasts)
          .set({
            status: 'failed',
            sentAt: new Date()
          })
          .where(eq(whatsappBroadcasts.id, id));
      } catch (updateErr) {
        console.error('Error updating broadcast status to failed:', updateErr);
      }
      
      return { 
        success: false, 
        message: `Failed to send broadcast: ${error instanceof Error ? error.message : 'Unknown error'}` 
      };
    }
  }
  
  // Committee Members implementation
  async getCommitteeMembers(): Promise<CommitteeMember[]> {
    try {
      return await db
        .select()
        .from(committeeMembers)
        .orderBy(asc(committeeMembers.serialNumber));
    } catch (error) {
      console.error('Error getting committee members:', error);
      throw error;
    }
  }
  
  async getCommitteeMember(id: number): Promise<CommitteeMember | undefined> {
    try {
      const [member] = await db
        .select()
        .from(committeeMembers)
        .where(eq(committeeMembers.id, id));
      return member;
    } catch (error) {
      console.error(`Error getting committee member with ID ${id}:`, error);
      throw error;
    }
  }
  
  async createCommitteeMember(member: InsertCommitteeMember): Promise<CommitteeMember> {
    try {
      const [created] = await db
        .insert(committeeMembers)
        .values({
          ...member,
          createdAt: new Date(),
          updatedAt: new Date()
        })
        .returning();
      return created;
    } catch (error) {
      console.error('Error creating committee member:', error);
      throw error;
    }
  }
  
  async createManyCommitteeMembers(members: InsertCommitteeMember[]): Promise<{ count: number }> {
    try {
      // Insert in batches to handle a potentially large number of records
      const batchSize = 50;
      let insertedCount = 0;
      
      for (let i = 0; i < members.length; i += batchSize) {
        const batch = members.slice(i, i + batchSize).map(member => ({
          ...member,
          createdAt: new Date(),
          updatedAt: new Date()
        }));
        
        const result = await db
          .insert(committeeMembers)
          .values(batch)
          .returning();
        
        insertedCount += result.length;
      }
      
      return { count: insertedCount };
    } catch (error) {
      console.error('Error creating multiple committee members:', error);
      throw error;
    }
  }
  
  async updateCommitteeMember(id: number, member: Partial<CommitteeMember>): Promise<CommitteeMember> {
    try {
      const [updated] = await db
        .update(committeeMembers)
        .set({
          ...member,
          updatedAt: new Date()
        })
        .where(eq(committeeMembers.id, id))
        .returning();
      
      if (!updated) {
        throw new Error(`Committee member with ID ${id} not found`);
      }
      
      return updated;
    } catch (error) {
      console.error(`Error updating committee member with ID ${id}:`, error);
      throw error;
    }
  }
  
  async deleteCommitteeMember(id: number): Promise<void> {
    try {
      await db
        .delete(committeeMembers)
        .where(eq(committeeMembers.id, id));
    } catch (error) {
      console.error(`Error deleting committee member with ID ${id}:`, error);
      throw error;
    }
  }

  // Family Tree implementation
  async getFamilyTreeByUserId(userId: number): Promise<FamilyMember[]> {
    try {
      return await db
        .select()
        .from(familyMembers)
        .where(eq(familyMembers.userId, userId))
        .orderBy(asc(familyMembers.createdAt));
    } catch (error) {
      console.error(`Error getting family tree for user ${userId}:`, error);
      throw error;
    }
  }

  async createFamilyMember(member: InsertFamilyMember): Promise<FamilyMember> {
    try {
      const [created] = await db
        .insert(familyMembers)
        .values({
          ...member,
          createdAt: new Date(),
          updatedAt: new Date()
        })
        .returning();
      return created;
    } catch (error) {
      console.error('Error creating family member:', error);
      throw error;
    }
  }

  async updateFamilyMember(id: number, member: Partial<FamilyMember>): Promise<FamilyMember> {
    try {
      const [updated] = await db
        .update(familyMembers)
        .set({
          ...member,
          updatedAt: new Date()
        })
        .where(eq(familyMembers.id, id))
        .returning();
      
      if (!updated) {
        throw new Error(`Family member with ID ${id} not found`);
      }
      
      return updated;
    } catch (error) {
      console.error(`Error updating family member with ID ${id}:`, error);
      throw error;
    }
  }

  async deleteFamilyMember(id: number): Promise<void> {
    try {
      await db
        .delete(familyMembers)
        .where(eq(familyMembers.id, id));
    } catch (error) {
      console.error(`Error deleting family member with ID ${id}:`, error);
      throw error;
    }
  }

  // Board Students implementation
  async getBoardStudents(): Promise<BoardStudent[]> {
    try {
      return await db
        .select()
        .from(boardStudents)
        .orderBy(desc(boardStudents.createdAt));
    } catch (error) {
      console.error('Error getting board students:', error);
      throw error;
    }
  }

  async createBoardStudent(student: InsertBoardStudent): Promise<BoardStudent> {
    try {
      const [created] = await db
        .insert(boardStudents)
        .values({
          ...student,
          createdAt: new Date(),
        })
        .returning();
      return created;
    } catch (error) {
      console.error('Error creating board student:', error);
      throw error;
    }
  }
}

export const storage = new DatabaseStorage();
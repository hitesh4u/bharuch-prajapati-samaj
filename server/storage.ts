import { matrimonialProfiles, type MatrimonialProfile, type InsertMatrimonialProfile, type SearchMatrimonialProfile, type UpdateProfileVisibility, donors, type Donor, type SearchDonor, type InsertDonor, profileViews, type ProfileView, users, type User, systemSettings, type SystemSetting, members, type Member, type InsertMember, type SearchMember } from "@shared/schema";
import { db } from "./db";
import { and, ilike, eq, between, or, sql, desc, count, type SQL } from "drizzle-orm";

export interface IStorage {
  // Matrimonial Profile methods
  getMatrimonialProfiles(): Promise<MatrimonialProfile[]>;
  getMatrimonialProfile(id: number): Promise<MatrimonialProfile | undefined>;
  createMatrimonialProfile(profile: InsertMatrimonialProfile): Promise<MatrimonialProfile>;
  searchMatrimonialProfiles(criteria: SearchMatrimonialProfile): Promise<MatrimonialProfile[]>;
  updateProfilePhoto(id: number, photoUrl: string, isProfilePhoto?: boolean): Promise<MatrimonialProfile>;
  updateMatrimonialProfile(id: number, profile: Partial<MatrimonialProfile>): Promise<MatrimonialProfile>;
  updateProfileVisibility(id: number, status: UpdateProfileVisibility): Promise<MatrimonialProfile>;
  getAllProfiles(): Promise<MatrimonialProfile[]>;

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
}

export class DatabaseStorage implements IStorage {
  async getMatrimonialProfiles(): Promise<MatrimonialProfile[]> {
    return await db
      .select()
      .from(matrimonialProfiles)
      .where(eq(matrimonialProfiles.isVisible, true))
      .orderBy(desc(matrimonialProfiles.createdAt));
  }

  async getMatrimonialProfile(id: number): Promise<MatrimonialProfile | undefined> {
    const [profile] = await db
      .select()
      .from(matrimonialProfiles)
      .where(eq(matrimonialProfiles.id, id));
    return profile;
  }

  async createMatrimonialProfile(profile: InsertMatrimonialProfile): Promise<MatrimonialProfile> {
    try {
      const formattedProfile = {
        ...profile,
        birthDate: profile.birthDate instanceof Date
          ? profile.birthDate.toISOString().split('T')[0]
          : profile.birthDate,
        isVisible: false, // All new profiles start as hidden
        createdAt: new Date(),
        updatedAt: new Date(),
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

  async searchMatrimonialProfiles(criteria: SearchMatrimonialProfile): Promise<MatrimonialProfile[]> {
    const conditions = [eq(matrimonialProfiles.isVisible, true)];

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

    return await db
      .select()
      .from(matrimonialProfiles)
      .where(and(...conditions))
      .orderBy(desc(matrimonialProfiles.createdAt));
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

  async updateMatrimonialProfile(id: number, profile: Partial<MatrimonialProfile>): Promise<MatrimonialProfile> {
    const [updated] = await db
      .update(matrimonialProfiles)
      .set({
        ...profile,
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

  async getAllProfiles(): Promise<MatrimonialProfile[]> {
    return await db
      .select()
      .from(matrimonialProfiles)
      .orderBy(desc(matrimonialProfiles.createdAt));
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
      conditions.push(ilike(donors.location, `%${criteria.location}%`));
    }

    if (criteria.name) {
      conditions.push(ilike(donors.name, `%${criteria.name}%`));
    }

    if (criteria.sex) {
      conditions.push(eq(donors.sex, criteria.sex));
    }

    return await db
      .select()
      .from(donors)
      .where(and(...conditions))
      .orderBy(desc(donors.id));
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
}

export const storage = new DatabaseStorage();
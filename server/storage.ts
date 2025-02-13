import { donors, type Donor, type InsertDonor, type SearchDonor } from "@shared/schema";
import { matrimonialProfiles, type MatrimonialProfile, type InsertMatrimonialProfile, type SearchMatrimonialProfile } from "@shared/schema";
import { db } from "./db";
import { and, ilike, eq, between, or, sql, desc } from "drizzle-orm";
import { systemSettings, profileViews, type SystemSetting, type InsertSystemSetting, type ProfileView, type InsertProfileView } from "@shared/schema";

export interface IStorage {
  // Keep existing donor methods
  getDonors(): Promise<Donor[]>;
  searchDonors(criteria: SearchDonor): Promise<Donor[]>;
  createDonor(donor: InsertDonor): Promise<Donor>;
  createManyDonors(donors: InsertDonor[]): Promise<Donor[]>;

  // Update matrimonial profile methods
  getMatrimonialProfiles(): Promise<MatrimonialProfile[]>;
  getPendingMatrimonialProfiles(): Promise<MatrimonialProfile[]>;
  getMatrimonialProfile(id: number): Promise<MatrimonialProfile | undefined>;
  createMatrimonialProfile(profile: InsertMatrimonialProfile): Promise<MatrimonialProfile>;
  searchMatrimonialProfiles(criteria: SearchMatrimonialProfile): Promise<MatrimonialProfile[]>;
  updateProfilePhoto(id: number, photoUrl: string, isProfilePhoto?: boolean): Promise<MatrimonialProfile>;
  approveProfile(id: number, isApproved: boolean, adminComment?: string): Promise<MatrimonialProfile>;
  getRejectedMatrimonialProfiles(): Promise<MatrimonialProfile[]>;
  toggleProfileVisibility(id: number, isVisible: boolean): Promise<MatrimonialProfile>;
  getAllMatrimonialProfiles(): Promise<MatrimonialProfile[]>;
  getArchivedProfiles(): Promise<MatrimonialProfile[]>;
  deleteProfile(id: number): Promise<void>;
  updateMatrimonialProfile(id: number, profile: InsertMatrimonialProfile): Promise<MatrimonialProfile>;

  // System Settings methods
  getSetting(key: string): Promise<string | null>;
  updateSetting(key: string, value: string, userId: number): Promise<SystemSetting>;

  // Profile Views methods
  getProfileViewCount(userId: number): Promise<number>;
  trackProfileView(data: InsertProfileView): Promise<ProfileView>;
  getViewedProfiles(userId: number): Promise<number[]>;
}

export class DatabaseStorage implements IStorage {
  async getDonors(): Promise<Donor[]> {
    return await db.select().from(donors);
  }

  async searchDonors(criteria: SearchDonor): Promise<Donor[]> {
    const conditions = [];

    if (criteria.name) {
      conditions.push(ilike(donors.name, `%${criteria.name}%`));
    }

    if (criteria.bloodType) {
      const searchBloodType = criteria.bloodType.replace("+", "+ Ve").replace("-", " Neg");
      conditions.push(or(
        eq(donors.bloodType, criteria.bloodType),
        eq(donors.bloodType, searchBloodType)
      ));
    }

    if (criteria.location) {
      conditions.push(ilike(donors.location, `%${criteria.location}%`));
    }

    if (criteria.sex && criteria.sex !== "any") {
      conditions.push(eq(donors.sex, criteria.sex));
    }

    if (criteria.ageRange?.min !== undefined && criteria.ageRange?.max !== undefined) {
      conditions.push(
        between(
          sql`CAST(${donors.age} AS integer)`,
          criteria.ageRange.min,
          criteria.ageRange.max
        )
      );
    }

    if (conditions.length === 0) {
      return this.getDonors();
    }

    return await db
      .select()
      .from(donors)
      .where(and(...conditions));
  }

  async createDonor(donor: InsertDonor): Promise<Donor> {
    const [created] = await db.insert(donors).values(donor).returning();
    return created;
  }

  async createManyDonors(insertDonors: InsertDonor[]): Promise<Donor[]> {
    if (insertDonors.length === 0) return [];
    const created = await db.insert(donors).values(insertDonors).returning();
    return created;
  }

  async getMatrimonialProfiles(): Promise<MatrimonialProfile[]> {
    return await db
      .select()
      .from(matrimonialProfiles)
      .where(and(
        eq(matrimonialProfiles.isActive, true),
        eq(matrimonialProfiles.isApproved, true),
        eq(matrimonialProfiles.isVisible, true)
      ))
      .orderBy(desc(matrimonialProfiles.createdAt));
  }

  async getPendingMatrimonialProfiles(): Promise<MatrimonialProfile[]> {
    return await db
      .select()
      .from(matrimonialProfiles)
      .where(and(
        eq(matrimonialProfiles.isActive, true),
        eq(matrimonialProfiles.isApproved, false),
        eq(matrimonialProfiles.isRejected, false)
      ))
      .orderBy(desc(matrimonialProfiles.createdAt));
  }

  async getMatrimonialProfile(id: number): Promise<MatrimonialProfile | undefined> {
    if (isNaN(id)) {
      return undefined;
    }

    try {
      const [profile] = await db
        .select()
        .from(matrimonialProfiles)
        .where(eq(matrimonialProfiles.id, id));
      return profile;
    } catch (error) {
      console.error("Error fetching profile:", error);
      return undefined;
    }
  }

  async createMatrimonialProfile(profile: InsertMatrimonialProfile): Promise<MatrimonialProfile> {
    try {
      // Convert birthDate to ISO string format if it's a Date object
      const formattedProfile = {
        ...profile,
        birthDate: profile.birthDate instanceof Date
          ? profile.birthDate.toISOString().split('T')[0]
          : profile.birthDate,
        isApproved: false,
        isRejected: false,
        isVisible: true,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Use type assertion to handle the array values correctly
      const [created] = await db
        .insert(matrimonialProfiles)
        .values([formattedProfile] as any)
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
      }
      throw error;
    }
  }

  async searchMatrimonialProfiles(criteria: SearchMatrimonialProfile): Promise<MatrimonialProfile[]> {
    const conditions = [
      eq(matrimonialProfiles.isActive, true),
      eq(matrimonialProfiles.isApproved, true),
      eq(matrimonialProfiles.isVisible, true)
    ];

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

    if (criteria.ageRange?.min !== undefined || criteria.ageRange?.max !== undefined) {
      const today = new Date();
      if (criteria.ageRange.min !== undefined) {
        const maxDate = new Date(today.getFullYear() - criteria.ageRange.min, today.getMonth(), today.getDate());
        conditions.push(sql`${matrimonialProfiles.birthDate} <= ${maxDate}`);
      }
      if (criteria.ageRange.max !== undefined) {
        const minDate = new Date(today.getFullYear() - criteria.ageRange.max - 1, today.getMonth(), today.getDate());
        conditions.push(sql`${matrimonialProfiles.birthDate} > ${minDate}`);
      }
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
          : { photos: sql`array_append(coalesce(${matrimonialProfiles.photos}, '{}'), ${photoUrl})` }
      )
      .where(eq(matrimonialProfiles.id, id))
      .returning();
    return updated;
  }

  async approveProfile(id: number, isApproved: boolean, adminComment?: string): Promise<MatrimonialProfile> {
    const [updated] = await db
      .update(matrimonialProfiles)
      .set({
        isApproved,
        isRejected: !isApproved,
        adminComment: adminComment || null
      })
      .where(eq(matrimonialProfiles.id, id))
      .returning();
    return updated;
  }

  async getRejectedMatrimonialProfiles(): Promise<MatrimonialProfile[]> {
    return await db
      .select()
      .from(matrimonialProfiles)
      .where(and(
        eq(matrimonialProfiles.isActive, true),
        eq(matrimonialProfiles.isRejected, true)
      ))
      .orderBy(desc(matrimonialProfiles.createdAt));
  }

  async toggleProfileVisibility(id: number, isVisible: boolean): Promise<MatrimonialProfile> {
    const [updated] = await db
      .update(matrimonialProfiles)
      .set({ isVisible })
      .where(eq(matrimonialProfiles.id, id))
      .returning();
    return updated;
  }

  async getAllMatrimonialProfiles(): Promise<MatrimonialProfile[]> {
    return await db
      .select()
      .from(matrimonialProfiles)
      .where(eq(matrimonialProfiles.isActive, true))
      .orderBy(desc(matrimonialProfiles.createdAt));
  }

  async getArchivedProfiles(): Promise<MatrimonialProfile[]> {
    try {
      const result = await db
        .select()
        .from(matrimonialProfiles)
        .where(eq(matrimonialProfiles.isActive, false))
        .execute();

      return result || [];
    } catch (error) {
      console.error("Database error:", error);
      return [];
    }
  }

  async deleteProfile(id: number): Promise<void> {
    if (isNaN(id)) {
      throw new Error("Invalid profile ID");
    }

    try {
      await db
        .update(matrimonialProfiles)
        .set({
          isActive: false,
          isVisible: false
        })
        .where(eq(matrimonialProfiles.id, id));
    } catch (error) {
      console.error("Error archiving profile:", error);
      throw new Error("Failed to archive profile");
    }
  }
  async updateMatrimonialProfile(id: number, profile: InsertMatrimonialProfile): Promise<MatrimonialProfile> {
    try {
      // Convert birthDate to ISO string format if it's a Date object
      const formattedProfile = {
        ...profile,
        birthDate: profile.birthDate instanceof Date
          ? profile.birthDate.toISOString().split('T')[0]
          : profile.birthDate,
        updatedAt: new Date()
      };

      const [updated] = await db
        .update(matrimonialProfiles)
        .set(formattedProfile)
        .where(eq(matrimonialProfiles.id, id))
        .returning();
      return updated;
    } catch (error: any) {
      if (error.code === '23505') {
        if (error.constraint === 'matrimonial_profiles_email_key') {
          throw new Error('Email address is already registered with another profile');
        }
        if (error.constraint === 'matrimonial_profiles_contact_key') {
          throw new Error('Contact number is already registered with another profile');
        }
      }
      throw error;
    }
  }

  // System Settings Implementation
  async getSetting(key: string): Promise<string | null> {
    const [setting] = await db
      .select()
      .from(systemSettings)
      .where(eq(systemSettings.key, key));
    return setting?.value ?? null;
  }

  async updateSetting(key: string, value: string, userId: number): Promise<SystemSetting> {
    const [setting] = await db
      .insert(systemSettings)
      .values({
        key,
        value,
        updatedBy: userId,
        updatedAt: new Date()
      })
      .onConflictDoUpdate({
        target: systemSettings.key,
        set: {
          value,
          updatedBy: userId,
          updatedAt: new Date()
        }
      })
      .returning();
    return setting;
  }

  // Profile Views Implementation
  async getProfileViewCount(userId: number): Promise<number> {
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(profileViews)
      .where(eq(profileViews.userId, userId));
    return Number(result[0]?.count) || 0;
  }

  async trackProfileView(data: InsertProfileView): Promise<ProfileView> {
    const [view] = await db
      .insert(profileViews)
      .values(data)
      .returning();
    return view;
  }

  async getViewedProfiles(userId: number): Promise<number[]> {
    const views = await db
      .select({ profileId: profileViews.profileId })
      .from(profileViews)
      .where(eq(profileViews.userId, userId));
    return views.map(v => v.profileId);
  }
}

export const storage = new DatabaseStorage();
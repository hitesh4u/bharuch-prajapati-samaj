import { matrimonialProfiles, type MatrimonialProfile, type InsertMatrimonialProfile, type SearchMatrimonialProfile, type UpdateProfileVisibility } from "@shared/schema";
import { db } from "./db";
import { and, ilike, eq, between, or, sql, desc } from "drizzle-orm";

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
        updatedAt: new Date()
      };

      const [created] = await db
        .insert(matrimonialProfiles)
        .values(formattedProfile)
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
      // First check if the profile exists
      const [existingProfile] = await db
        .select()
        .from(matrimonialProfiles)
        .where(eq(matrimonialProfiles.id, id));

      if (!existingProfile) {
        throw new Error(`Profile with ID ${id} not found`);
      }

      // Update the profile
      const [updated] = await db
        .update(matrimonialProfiles)
        .set({
          isVisible: status.isVisible,
          updatedAt: new Date()
        })
        .where(eq(matrimonialProfiles.id, id))
        .returning();

      console.log(`Updated profile ${id} visibility to: ${status.isVisible}`);
      return updated;
    } catch (error) {
      console.error('Error updating profile visibility:', error);
      throw error;
    }
  }

  async getAllProfiles(): Promise<MatrimonialProfile[]> {
    // Admin sees all profiles regardless of visibility
    return await db
      .select()
      .from(matrimonialProfiles)
      .orderBy(desc(matrimonialProfiles.createdAt));
  }
}

export const storage = new DatabaseStorage();
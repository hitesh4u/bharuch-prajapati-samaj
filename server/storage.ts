import { donors, type Donor, type InsertDonor, type SearchDonor } from "@shared/schema";
import { matrimonialProfiles, type MatrimonialProfile, type InsertMatrimonialProfile, type SearchMatrimonialProfile } from "@shared/schema";
import { db } from "./db";
import { and, ilike, eq, between, or, sql, desc } from "drizzle-orm";

interface UpdateProfileVisibility {
  isVisible: boolean;
}

export interface IStorage {
  // Blood Donor methods
  getDonors(): Promise<Donor[]>;
  searchDonors(criteria: SearchDonor): Promise<Donor[]>;
  createDonor(donor: InsertDonor): Promise<Donor>;
  createManyDonors(donors: InsertDonor[]): Promise<Donor[]>;

  // Matrimonial Profile methods
  getMatrimonialProfiles(): Promise<MatrimonialProfile[]>;
  getMatrimonialProfile(id: number): Promise<MatrimonialProfile | undefined>;
  createMatrimonialProfile(profile: InsertMatrimonialProfile): Promise<MatrimonialProfile>;
  searchMatrimonialProfiles(criteria: SearchMatrimonialProfile): Promise<MatrimonialProfile[]>;
  updateProfilePhoto(id: number, photoUrl: string, isProfilePhoto?: boolean): Promise<MatrimonialProfile>;
  updateMatrimonialProfile(id: number, profile: InsertMatrimonialProfile): Promise<MatrimonialProfile>;

  // New methods for profile workflow
  getPendingProfiles(): Promise<MatrimonialProfile[]>;
  getRejectedProfiles(): Promise<MatrimonialProfile[]>;
  updateProfileVisibility(id: number, status: UpdateProfileVisibility): Promise<MatrimonialProfile>;
  getAllProfiles(): Promise<MatrimonialProfile[]>; // Added
}

export class DatabaseStorage implements IStorage {
  async getDonors(): Promise<Donor[]> {
    return await db.select().from(donors).where(eq(donors.isActive, true));
  }

  async searchDonors(criteria: SearchDonor): Promise<Donor[]> {
    const conditions = [eq(donors.isActive, true)];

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
        eq(matrimonialProfiles.isVisible, true)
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
      const formattedProfile = {
        ...profile,
        birthDate: profile.birthDate instanceof Date
          ? profile.birthDate.toISOString().split('T')[0]
          : profile.birthDate,
        isActive: true,
        isVisible: false, // New profiles are hidden by default
        createdAt: new Date(),
        updatedAt: new Date()
      };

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
    const conditions = [eq(matrimonialProfiles.isActive, true)];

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

  async updateMatrimonialProfile(id: number, profile: InsertMatrimonialProfile): Promise<MatrimonialProfile> {
    try {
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

  async getPendingProfiles(): Promise<MatrimonialProfile[]> {
    return await db
      .select()
      .from(matrimonialProfiles)
      .where(and(
        eq(matrimonialProfiles.isPending, true),
        eq(matrimonialProfiles.isActive, true)
      ))
      .orderBy(desc(matrimonialProfiles.createdAt));
  }

  async getRejectedProfiles(): Promise<MatrimonialProfile[]> {
    return await db
      .select()
      .from(matrimonialProfiles)
      .where(and(
        eq(matrimonialProfiles.isRejected, true),
        eq(matrimonialProfiles.isActive, true)
      ))
      .orderBy(desc(matrimonialProfiles.createdAt));
  }

  async updateProfileVisibility(id: number, status: UpdateProfileVisibility): Promise<MatrimonialProfile> {
    try {
      const [updated] = await db
        .update(matrimonialProfiles)
        .set({
          isVisible: status.isVisible,
          updatedAt: new Date()
        })
        .where(eq(matrimonialProfiles.id, id))
        .returning();

      if (!updated) {
        throw new Error(`Profile with ID ${id} not found`);
      }

      return updated;
    } catch (error) {
      console.error("Error updating profile visibility:", error);
      throw error;
    }
  }
  async getAllProfiles(): Promise<MatrimonialProfile[]> { // Added
    return await db
      .select()
      .from(matrimonialProfiles)
      .where(eq(matrimonialProfiles.isActive, true))
      .orderBy(desc(matrimonialProfiles.createdAt));
  }
}

export const storage = new DatabaseStorage();
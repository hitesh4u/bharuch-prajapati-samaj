import { donors, type Donor, type InsertDonor, type SearchDonor } from "@shared/schema";
import { db } from "./db";
import { and, ilike, eq, between, or, sql } from "drizzle-orm";

export interface IStorage {
  getDonors(): Promise<Donor[]>;
  searchDonors(criteria: SearchDonor): Promise<Donor[]>;
  createDonor(donor: InsertDonor): Promise<Donor>;
  createManyDonors(donors: InsertDonor[]): Promise<Donor[]>;
}

export class DatabaseStorage implements IStorage {
  async getDonors(): Promise<Donor[]> {
    return await db.select().from(donors);
  }

  async searchDonors(criteria: SearchDonor): Promise<Donor[]> {
    const conditions = [];

    if (criteria.bloodType) {
      // Handle both formats: "O+" and "O + Ve"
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
}

export const storage = new DatabaseStorage();
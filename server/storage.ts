import { type Donor, type InsertDonor, type SearchDonor } from "@shared/schema";

export interface IStorage {
  getDonors(): Promise<Donor[]>;
  searchDonors(criteria: SearchDonor): Promise<Donor[]>;
  createDonor(donor: InsertDonor): Promise<Donor>;
  createManyDonors(donors: InsertDonor[]): Promise<Donor[]>;
}

export class MemStorage implements IStorage {
  private donors: Map<number, Donor>;
  private currentId: number;

  constructor() {
    this.donors = new Map();
    this.currentId = 1;
  }

  async getDonors(): Promise<Donor[]> {
    return Array.from(this.donors.values());
  }

  async searchDonors(criteria: SearchDonor): Promise<Donor[]> {
    return Array.from(this.donors.values()).filter((donor) => {
      if (criteria.bloodType && donor.bloodType !== criteria.bloodType) {
        return false;
      }
      if (
        criteria.location &&
        !donor.location.toLowerCase().includes(criteria.location.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }

  async createDonor(insertDonor: InsertDonor): Promise<Donor> {
    const id = this.currentId++;
    const donor: Donor = { ...insertDonor, id };
    this.donors.set(id, donor);
    return donor;
  }

  async createManyDonors(donors: InsertDonor[]): Promise<Donor[]> {
    return Promise.all(donors.map((donor) => this.createDonor(donor)));
  }
}

export const storage = new MemStorage();

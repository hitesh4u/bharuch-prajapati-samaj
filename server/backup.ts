import { storage } from "./storage";
import * as XLSX from "xlsx";
import fs from "fs";
import path from "path";
import { format } from "date-fns";

export interface BackupData {
  users: any[];
  matrimonialProfiles: any[];
  donors: any[];
  members: any[];
  careerGuidanceRegistrations: any[];
  notebookRegistrations: any[];
  paymentTransactions: any[];
  profileViews: any[];
  notificationRecipients: any[];
  committeeMembers: any[];
}

export class DatabaseBackup {
  private backupDir: string;

  constructor() {
    this.backupDir = path.join(process.cwd(), "backups");
    // Ensure backup directory exists
    if (!fs.existsSync(this.backupDir)) {
      fs.mkdirSync(this.backupDir, { recursive: true });
    }
  }

  async createFullBackup(): Promise<string> {
    console.log("Starting full database backup...");
    
    try {
      // Collect all data from different tables
      const backupData: BackupData = {
        users: await this.getUsers(),
        matrimonialProfiles: await this.getMatrimonialProfiles(),
        donors: await this.getDonors(),
        members: await this.getMembers(),
        careerGuidanceRegistrations: await this.getCareerGuidanceRegistrations(),
        notebookRegistrations: await this.getNotebookRegistrations(),
        paymentTransactions: await this.getPaymentTransactions(),
        profileViews: await this.getProfileViews(),
        notificationRecipients: await this.getNotificationRecipients(),
        committeeMembers: await this.getCommitteeMembers(),
      };

      // Generate timestamp for backup filename
      const timestamp = format(new Date(), "yyyy-MM-dd_HH-mm-ss");
      const backupFileName = `database_backup_${timestamp}.xlsx`;
      const backupPath = path.join(this.backupDir, backupFileName);

      // Create Excel workbook with multiple sheets
      const workbook = XLSX.utils.book_new();

      // Add each table as a separate sheet
      Object.entries(backupData).forEach(([tableName, data]) => {
        if (data && data.length > 0) {
          const worksheet = XLSX.utils.json_to_sheet(data);
          XLSX.utils.book_append_sheet(workbook, worksheet, tableName);
        } else {
          // Create empty sheet if no data
          const worksheet = XLSX.utils.json_to_sheet([]);
          XLSX.utils.book_append_sheet(workbook, worksheet, tableName);
        }
      });

      // Add metadata sheet
      const metadata = [{
        backupDate: new Date().toISOString(),
        totalUsers: backupData.users.length,
        totalMatrimonialProfiles: backupData.matrimonialProfiles.length,
        totalDonors: backupData.donors.length,
        totalMembers: backupData.members.length,
        totalCareerRegistrations: backupData.careerGuidanceRegistrations.length,
        totalNotebookRegistrations: backupData.notebookRegistrations.length,
        totalPaymentTransactions: backupData.paymentTransactions.length,
        totalProfileViews: backupData.profileViews.length,
        totalNotificationRecipients: backupData.notificationRecipients.length,
        totalCommitteeMembers: backupData.committeeMembers.length,
      }];
      
      const metadataSheet = XLSX.utils.json_to_sheet(metadata);
      XLSX.utils.book_append_sheet(workbook, metadataSheet, "BackupMetadata");

      // Write the file
      XLSX.writeFile(workbook, backupPath);
      
      console.log(`Full backup created successfully: ${backupFileName}`);
      return backupFileName;
      
    } catch (error) {
      console.error("Error creating full backup:", error);
      throw new Error(`Failed to create backup: ${error.message}`);
    }
  }

  async createMatrimonialBackup(): Promise<string> {
    console.log("Starting matrimonial profiles backup...");
    
    try {
      const profiles = await this.getMatrimonialProfiles();
      const transactions = await this.getPaymentTransactions();
      const views = await this.getProfileViews();

      const timestamp = format(new Date(), "yyyy-MM-dd_HH-mm-ss");
      const backupFileName = `matrimonial_backup_${timestamp}.xlsx`;
      const backupPath = path.join(this.backupDir, backupFileName);

      const workbook = XLSX.utils.book_new();

      // Matrimonial profiles sheet
      const profilesSheet = XLSX.utils.json_to_sheet(profiles);
      XLSX.utils.book_append_sheet(workbook, profilesSheet, "MatrimonialProfiles");

      // Payment transactions sheet
      const transactionsSheet = XLSX.utils.json_to_sheet(transactions);
      XLSX.utils.book_append_sheet(workbook, transactionsSheet, "PaymentTransactions");

      // Profile views sheet
      const viewsSheet = XLSX.utils.json_to_sheet(views);
      XLSX.utils.book_append_sheet(workbook, viewsSheet, "ProfileViews");

      // Statistics sheet
      const stats = [{
        backupDate: new Date().toISOString(),
        totalProfiles: profiles.length,
        activeProfiles: profiles.filter(p => p.isActive).length,
        approvedProfiles: profiles.filter(p => p.status === 'approved').length,
        paidProfiles: profiles.filter(p => p.paymentStatus === 'paid').length,
        totalTransactions: transactions.length,
        totalViews: views.length,
      }];
      
      const statsSheet = XLSX.utils.json_to_sheet(stats);
      XLSX.utils.book_append_sheet(workbook, statsSheet, "Statistics");

      XLSX.writeFile(workbook, backupPath);
      
      console.log(`Matrimonial backup created successfully: ${backupFileName}`);
      return backupFileName;
      
    } catch (error) {
      console.error("Error creating matrimonial backup:", error);
      throw new Error(`Failed to create matrimonial backup: ${error.message}`);
    }
  }

  async getBackupList(): Promise<string[]> {
    try {
      const files = fs.readdirSync(this.backupDir);
      return files.filter(file => file.endsWith('.xlsx')).sort().reverse();
    } catch (error) {
      console.error("Error reading backup directory:", error);
      return [];
    }
  }

  getBackupPath(fileName: string): string {
    return path.join(this.backupDir, fileName);
  }

  async deleteBackup(fileName: string): Promise<void> {
    const filePath = path.join(this.backupDir, fileName);
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log(`Backup deleted: ${fileName}`);
      }
    } catch (error) {
      console.error(`Error deleting backup ${fileName}:`, error);
      throw new Error(`Failed to delete backup: ${error.message}`);
    }
  }

  // Helper methods to get data from storage
  private async getUsers(): Promise<any[]> {
    try {
      const users = await storage.getUsers();
      return users.map(user => ({
        ...user,
        password: "[REDACTED]" // Remove password from backup for security
      }));
    } catch (error) {
      console.error("Error fetching users for backup:", error);
      return [];
    }
  }

  private async getMatrimonialProfiles(): Promise<any[]> {
    try {
      return await storage.getMatrimonialProfiles();
    } catch (error) {
      console.error("Error fetching matrimonial profiles for backup:", error);
      return [];
    }
  }

  private async getDonors(): Promise<any[]> {
    try {
      return await storage.getDonors();
    } catch (error) {
      console.error("Error fetching donors for backup:", error);
      return [];
    }
  }

  private async getMembers(): Promise<any[]> {
    try {
      return await storage.getMembers();
    } catch (error) {
      console.error("Error fetching members for backup:", error);
      return [];
    }
  }

  private async getCareerGuidanceRegistrations(): Promise<any[]> {
    try {
      return await storage.getCareerGuidanceRegistrations();
    } catch (error) {
      console.error("Error fetching career guidance registrations for backup:", error);
      return [];
    }
  }

  private async getNotebookRegistrations(): Promise<any[]> {
    try {
      return await storage.getNotebookRegistrations();
    } catch (error) {
      console.error("Error fetching notebook registrations for backup:", error);
      return [];
    }
  }

  private async getPaymentTransactions(): Promise<any[]> {
    try {
      return await storage.getPaymentTransactions();
    } catch (error) {
      console.error("Error fetching payment transactions for backup:", error);
      return [];
    }
  }

  private async getProfileViews(): Promise<any[]> {
    try {
      return await storage.getProfileViews();
    } catch (error) {
      console.error("Error fetching profile views for backup:", error);
      return [];
    }
  }

  private async getNotificationRecipients(): Promise<any[]> {
    try {
      return await storage.getNotificationRecipients();
    } catch (error) {
      console.error("Error fetching notification recipients for backup:", error);
      return [];
    }
  }

  private async getCommitteeMembers(): Promise<any[]> {
    try {
      return await storage.getCommitteeMembers();
    } catch (error) {
      console.error("Error fetching committee members for backup:", error);
      return [];
    }
  }
}
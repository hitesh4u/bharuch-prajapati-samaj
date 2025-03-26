// Direct Excel import script for one-time data loading
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as XLSX from 'xlsx';
import { db } from '../server/db.js';
import { members } from '../shared/schema.js';
import { eq } from 'drizzle-orm';

// Get current file directory in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function importExcelDirectly() {
  try {
    console.log('Starting direct Excel import process...');
    
    // Path to the Excel file
    const filePath = path.resolve(path.join(__dirname, '../attached_assets/Document from True.xlsx'));
    
    if (!fs.existsSync(filePath)) {
      console.error(`File not found: ${filePath}`);
      return;
    }
    
    console.log(`Using file: ${filePath}`);
    console.log(`File size: ${fs.statSync(filePath).size} bytes`);

    // Read the Excel file
    const workbook = XLSX.read(fs.readFileSync(filePath));
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet);
    
    console.log(`Found ${rows.length} rows in the Excel file`);
    
    // Transform Excel rows to member objects
    const memberRecords = rows.map((row) => ({
      serialNumber: parseInt(row["Member Serial Number"] || "0"),
      name: row["Member Name"] || "",
      address: row["Address"] || "",
      village: row["Village/Town"] || "",
      taluka: row["Taluka"] || "",
      district: row["District"] || "",
      pincode: row["Pincode"]?.toString() || "",
      mobileNumber: row["Mobile Number"]?.toString() || "",
      educationDetail: row["Education Detail"] || "",
      jobBusiness: row["Job/Business"] || "",
      dateOfBirth: row["Date of Birth"] ? new Date(row["Date of Birth"]) : null,
      bloodGroup: row["Blood Group"] || "",
      email: row["E-mail ID"] || "",
      isActive: true
    }));
    
    // Filter out invalid members
    const validMembers = memberRecords.filter(m => 
      m.serialNumber > 0 && 
      m.name && 
      m.address &&
      m.village &&
      m.taluka &&
      m.district
    );
    
    console.log(`Found ${validMembers.length} valid members (${rows.length - validMembers.length} invalid records skipped)`);
    
    if (validMembers.length === 0) {
      console.error("No valid members found in the file. Each member must have a serial number, name, address, village, taluka, and district");
      return;
    }
    
    // First, check if we need to clear the existing data
    const existingCount = await db.select({ count: { value: members.id } })
      .from(members);
      
    if (existingCount.length > 0 && existingCount[0].count && existingCount[0].count.value > 0) {
      console.log(`Found ${existingCount[0].count.value} existing members in the database.`);
      const confirmation = process.argv.includes('--force');
      
      if (!confirmation) {
        console.error('Database already contains members. Run with --force parameter to clear existing data.');
        return;
      }
      
      console.log('Clearing existing members data as --force flag is present...');
      await db.delete(members);
      console.log('Existing data cleared successfully.');
    }
    
    // Insert the members into the database
    console.log('Inserting members into the database...');
    const insertedMembers = await db.insert(members).values(validMembers);
    
    console.log(`Imported ${validMembers.length} members successfully.`);
    
  } catch (error) {
    console.error('Error during direct import:', error);
  } finally {
    // Always close the database connection
    process.exit(0);
  }
}

importExcelDirectly().catch(console.error);
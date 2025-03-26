// Direct Excel import script for one-time data loading
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as XLSX from 'xlsx';
import { db } from '../server/db';
import { members } from '../shared/schema';
import { eq } from 'drizzle-orm';
import { storage } from '../server/storage';

// Get current file path in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Process "Document from True.xlsx" file
 */
async function processDocumentFromTrue() {
  try {
    const filePath = path.resolve(path.join(__dirname, '../attached_assets/Document from True.xlsx'));
    
    if (!fs.existsSync(filePath)) {
      console.error(`File not found: ${filePath}`);
      return [];
    }
    
    console.log(`Processing file: Document from True.xlsx`);
    console.log(`File size: ${fs.statSync(filePath).size} bytes`);

    // Read the Excel file
    const workbook = XLSX.read(fs.readFileSync(filePath));
    const sheet = workbook.Sheets['Sheet2']; // This file uses Sheet2
    const rows = XLSX.utils.sheet_to_json(sheet);
    
    console.log(`Found ${rows.length} rows in the file`);
    
    // Transform Excel rows to member objects
    // The column headers in this file are weird, so we map them manually
    const headerMap = {
      membershipNumber: "PRAJAPATI SAMAJ EDUCATION AND CHARITABLE TRUST, BHARUCH",
      name: "__EMPTY",
      address: "__EMPTY_1",
      village: "__EMPTY_2",
      taluka: "__EMPTY_3",
      district: "__EMPTY_4",
      pincode: "__EMPTY_5",
      mobileNumber: "PRAJAPATI SAMAJ EDUCATION AND CHARITABLE TRUST, BHARUCH_1",
      educationDetail: "__EMPTY_6",
      jobBusiness: "__EMPTY_7",
      dateOfBirth: "__EMPTY_8",
      bloodGroup: "__EMPTY_9",
      email: "__EMPTY_10"
    };
    
    const memberRecords = rows.map((row: any, index: number) => {
      // Skip the header row
      if (index === 0) return null;
      
      // Handle membership number - could be in different formats
      let serialNumber = 0;
      const membershipRaw = row[headerMap.membershipNumber];
      if (typeof membershipRaw === 'number') {
        serialNumber = membershipRaw;
      } else if (typeof membershipRaw === 'string') {
        // Try to extract a number from the string
        const match = membershipRaw.match(/\d+/);
        if (match) {
          serialNumber = parseInt(match[0]);
        }
      }

      // Convert date format if needed
      let dateOfBirth = null;
      const dobRaw = row[headerMap.dateOfBirth];
      if (dobRaw) {
        if (typeof dobRaw === 'number' && dobRaw > 10000) {
          // Excel stores dates as days since 1900-01-01
          // Convert Excel date number to JS Date
          dateOfBirth = new Date(Math.round((dobRaw - 25569) * 86400 * 1000));
        } else if (typeof dobRaw === 'string') {
          // Try to parse the date string
          const parsedDate = new Date(dobRaw);
          if (!isNaN(parsedDate.getTime())) {
            dateOfBirth = parsedDate;
          }
        }
      }

      return {
        serialNumber: serialNumber,
        name: row[headerMap.name] || "",
        address: row[headerMap.address] || "",
        village: row[headerMap.village] || "",
        taluka: row[headerMap.taluka] || "",
        district: row[headerMap.district] || "",
        pincode: row[headerMap.pincode]?.toString() || "",
        mobileNumber: row[headerMap.mobileNumber]?.toString() || "",
        educationDetail: row[headerMap.educationDetail] || "",
        jobBusiness: row[headerMap.jobBusiness] || "",
        dateOfBirth: dateOfBirth,
        bloodGroup: row[headerMap.bloodGroup] || "",
        email: row[headerMap.email] || "",
      };
    }).filter(Boolean); // Remove null values
    
    return memberRecords;
  } catch (error) {
    console.error('Error processing Document from True.xlsx:', error);
    return [];
  }
}

/**
 * Process "members.xlsx" file
 */
async function processMembersExcel() {
  try {
    const filePath = path.resolve(path.join(__dirname, '../attached_assets/members.xlsx'));
    
    if (!fs.existsSync(filePath)) {
      console.error(`File not found: ${filePath}`);
      return [];
    }
    
    console.log(`Processing file: members.xlsx`);
    console.log(`File size: ${fs.statSync(filePath).size} bytes`);

    // Read the Excel file - this file has multiple sheets, we'll use Sheet11 as it has the most complete data
    const workbook = XLSX.read(fs.readFileSync(filePath));
    const sheet = workbook.Sheets['Sheet11']; // This sheet has the most complete data
    const rows = XLSX.utils.sheet_to_json(sheet);
    
    console.log(`Found ${rows.length} rows in Sheet11`);
    
    // Map Gujarati headers to our field names
    const headerMap = {
      serialNumber: "સભ્ય પદ ક્રમાંક",
      name: "સભ્યોના નામ",
      address: "રહેઠાણ",
      village: "ગામ/નગર",
      taluka: "તાલુકા",
      district: "જિલ્લો",
      pincode: "પીન કોડ",
      mobileNumber: "મોબાઈલ નંબર",
      educationDetail: "શૈક્ષણિક લાયકાત",
      jobBusiness: "વ્યવસાય",
      dateOfBirth: "જન્મ તારીખ",
      bloodGroup: "બ્લડ ગ્રુપ",
    };
    
    const memberRecords = rows.map((row: any) => {
      // Convert date format if needed
      let dateOfBirth = null;
      const dobRaw = row[headerMap.dateOfBirth];
      if (dobRaw) {
        if (typeof dobRaw === 'number' && dobRaw > 10000) {
          // Excel stores dates as days since 1900-01-01
          // Convert Excel date number to JS Date
          dateOfBirth = new Date(Math.round((dobRaw - 25569) * 86400 * 1000));
        } else if (typeof dobRaw === 'string') {
          // Try to parse the date string
          const parsedDate = new Date(dobRaw);
          if (!isNaN(parsedDate.getTime())) {
            dateOfBirth = parsedDate;
          }
        }
      }

      // Combine education and occupation into a single field if needed
      let education = row[headerMap.educationDetail] || "";
      let occupation = row[headerMap.jobBusiness] || "";
      let educationDetail = education;
      let jobBusiness = occupation;
      
      // If there's a combined field, use that
      if (row["શૈક્ષણિક લાયકાત / વ્યવસાય"]) {
        const combined = row["શૈક્ષણિક લાયકાત / વ્યવસાય"].split(" / ");
        if (combined.length > 1) {
          educationDetail = combined[0] || education;
          jobBusiness = combined[1] || occupation;
        }
      }

      return {
        serialNumber: row[headerMap.serialNumber] || 0,
        name: row[headerMap.name] || "",
        address: row[headerMap.address] || "",
        village: row[headerMap.village] || "",
        taluka: row[headerMap.taluka] || "",
        district: row[headerMap.district] || "",
        pincode: row[headerMap.pincode]?.toString() || "",
        mobileNumber: row[headerMap.mobileNumber]?.toString() || "",
        educationDetail: educationDetail,
        jobBusiness: jobBusiness,
        dateOfBirth: dateOfBirth,
        bloodGroup: row[headerMap.bloodGroup] || "",
        email: "", // This file doesn't seem to have email
      };
    });
    
    return memberRecords;
  } catch (error) {
    console.error('Error processing members.xlsx:', error);
    return [];
  }
}

async function importExcelDirectly() {
  try {
    console.log('Starting direct Excel import process...');
    
    // Process both Excel files
    const membersFromDocumentTrue = await processDocumentFromTrue();
    const membersFromMembersExcel = await processMembersExcel();
    
    // Combine the results, preferring the more complete data when duplicates exist
    const memberMap = new Map();
    
    // First add members from Document from True.xlsx
    membersFromDocumentTrue.forEach(member => {
      if (member.serialNumber > 0 && member.name && member.name.trim() !== "") {
        memberMap.set(member.serialNumber, member);
      }
    });
    
    // Then supplement with data from members.xlsx, but don't overwrite existing complete entries
    membersFromMembersExcel.forEach(member => {
      if (member.serialNumber > 0 && member.name && member.name.trim() !== "") {
        if (!memberMap.has(member.serialNumber)) {
          memberMap.set(member.serialNumber, member);
        } else {
          // If entry already exists, fill in any missing fields
          const existingMember = memberMap.get(member.serialNumber);
          const updatedMember = { ...existingMember };
          
          // For each field in the member object, use the new value if the existing one is empty
          Object.keys(member).forEach(key => {
            if (!existingMember[key] && member[key]) {
              updatedMember[key] = member[key];
            }
          });
          
          memberMap.set(member.serialNumber, updatedMember);
        }
      }
    });
    
    // Convert map back to array
    const validMembers = Array.from(memberMap.values());
    
    console.log(`Combined ${membersFromDocumentTrue.length} members from Document from True.xlsx and ${membersFromMembersExcel.length} members from members.xlsx`);
    console.log(`Total unique valid members: ${validMembers.length}`);
    
    if (validMembers.length === 0) {
      console.error("No valid members found in the files. Each member must have a serial number and name.");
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
    
    // Insert the members into the database using our storage interface
    console.log('Inserting members into the database...');
    try {
      // Process in batches to avoid overwhelming the database
      const BATCH_SIZE = 200;
      let inserted = 0;
      
      for (let i = 0; i < validMembers.length; i += BATCH_SIZE) {
        const batch = validMembers.slice(i, i + BATCH_SIZE);
        const result = await storage.createManyMembers(batch);
        inserted += result.count;
        console.log(`Inserted batch ${Math.floor(i/BATCH_SIZE) + 1}/${Math.ceil(validMembers.length/BATCH_SIZE)}: ${result.count} members`);
      }
      
      console.log(`Imported ${inserted} members successfully.`);
    } catch (err) {
      console.error('Error while inserting members:', err);
    }
    
  } catch (error) {
    console.error('Error during direct import:', error);
  }
}

// Execute the import function
importExcelDirectly().catch(console.error);
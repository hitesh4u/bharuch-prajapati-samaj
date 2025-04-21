import { createInsertCommitteeMemberSchema, InsertCommitteeMember } from "@shared/schema";
import { db } from "@server/db";
import { storage } from "@server/storage";
import * as path from "path";
import * as fs from "fs";
const xlsx = require("xlsx");

async function importCommitteeMembers() {
  try {
    console.log("Starting committee members import...");
    
    // Path to the Excel file
    const excelPath = path.resolve("attached_assets/Document from True (1).xlsx");
    console.log(`Looking for file at: ${excelPath}`);
    
    // Check if file exists
    if (!fs.existsSync(excelPath)) {
      console.error(`Excel file not found at ${excelPath}`);
      
      // Try to find any Excel files in the attached_assets directory
      const assetsDir = path.resolve("attached_assets");
      if (fs.existsSync(assetsDir)) {
        const files = fs.readdirSync(assetsDir);
        const excelFiles = files.filter(file => file.endsWith(".xlsx") || file.endsWith(".xls"));
        
        if (excelFiles.length > 0) {
          console.log(`Found Excel files: ${excelFiles.join(", ")}`);
          // Use the first Excel file found
          const alternativePath = path.join(assetsDir, excelFiles[0]);
          console.log(`Using alternative Excel file: ${alternativePath}`);
          
          // Proceed with the alternative file
          await processExcelFile(alternativePath);
        } else {
          console.error("No Excel files found in attached_assets directory");
          return;
        }
      } else {
        console.error(`Directory not found: ${assetsDir}`);
        return;
      }
    } else {
      // Proceed with the original file
      await processExcelFile(excelPath);
    }
    
  } catch (error) {
    console.error("Error importing committee members:", error);
  }
}

async function processExcelFile(filePath: string) {
  try {
    // Read the Excel file
    const workbook = xlsx.readFile(filePath);
    
    // Get the first sheet
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    
    // Convert sheet to JSON
    const data = xlsx.utils.sheet_to_json(worksheet, { header: 1, defval: null });
    
    console.log(`Read ${data.length} rows from Excel file`);
    
    // Find the header row - usually it's row 1 or 2 (0 or 1 in array index)
    // Column headers are: ક્રમ (Serial), નામ (Name), હોદ્દો (Position), કાર્યક્ષેત્ર (Work Area), રહેઠાણ (Address), સંપર્ક નંબર (Contact)
    let headerRowIndex = -1;
    
    for (let i = 0; i < Math.min(5, data.length); i++) {
      if (Array.isArray(data[i]) && data[i].length > 3) {
        const row = data[i];
        const possibleHeaders = row.filter(cell => cell !== null);
        
        if (possibleHeaders.length >= 4) {
          // Check if this row might be a header row (contains position and contact fields)
          const rowStr = JSON.stringify(row).toLowerCase();
          if ((rowStr.includes("ક્રમ") || rowStr.includes("name") || rowStr.includes("position") || 
               rowStr.includes("હોદ્દો") || rowStr.includes("નામ"))) {
            headerRowIndex = i;
            break;
          }
        }
      }
    }
    
    if (headerRowIndex === -1) {
      console.error("Could not find header row in Excel file");
      return;
    }
    
    console.log(`Found header row at index ${headerRowIndex}: ${JSON.stringify(data[headerRowIndex])}`);
    
    // Extract members data starting from the row after headers
    const members: InsertCommitteeMember[] = [];
    const headerRow = data[headerRowIndex];
    
    // Determine column indices
    let serialNoIndex = -1;
    let nameIndex = -1;
    let positionIndex = -1;
    let workAreaIndex = -1;
    let addressIndex = -1;
    let contactIndex = -1;
    
    // Map column headers to indices
    for (let i = 0; i < headerRow.length; i++) {
      const header = headerRow[i];
      if (!header) continue;
      
      const headerStr = String(header).toLowerCase();
      
      if (headerStr.includes("ક્રમ") || headerStr.includes("serial")) {
        serialNoIndex = i;
      } else if (headerStr.includes("નામ") || headerStr.includes("name")) {
        nameIndex = i;
      } else if (headerStr.includes("હોદ્દો") || headerStr.includes("position")) {
        positionIndex = i;
      } else if (headerStr.includes("કાર્યક્ષેત્ર") || headerStr.includes("work")) {
        workAreaIndex = i;
      } else if (headerStr.includes("રહેઠાણ") || headerStr.includes("address")) {
        addressIndex = i;
      } else if (headerStr.includes("સંપર્ક") || headerStr.includes("contact") || headerStr.includes("phone") || headerStr.includes("mobile")) {
        contactIndex = i;
      }
    }
    
    console.log(`Column indices - Serial: ${serialNoIndex}, Name: ${nameIndex}, Position: ${positionIndex}, Work Area: ${workAreaIndex}, Address: ${addressIndex}, Contact: ${contactIndex}`);
    
    // Validate that we found all required columns
    if (nameIndex === -1 || positionIndex === -1 || addressIndex === -1 || contactIndex === -1) {
      console.error("Could not identify all required columns in Excel file");
      return;
    }
    
    // Process data rows
    for (let i = headerRowIndex + 1; i < data.length; i++) {
      const row = data[i];
      
      // Skip empty rows
      if (!row || row.length === 0 || row.every(cell => cell === null)) {
        continue;
      }
      
      // Extract values from the row
      const serialNo = serialNoIndex >= 0 && row[serialNoIndex] ? Number(row[serialNoIndex]) : i - headerRowIndex;
      const name = nameIndex >= 0 && row[nameIndex] ? String(row[nameIndex]) : "";
      const position = positionIndex >= 0 && row[positionIndex] ? String(row[positionIndex]) : "";
      const workArea = workAreaIndex >= 0 && row[workAreaIndex] ? String(row[workAreaIndex]) : "";
      const address = addressIndex >= 0 && row[addressIndex] ? String(row[addressIndex]) : "";
      const contactNumber = contactIndex >= 0 && row[contactIndex] ? String(row[contactIndex]) : "";
      
      // Skip rows without essential data
      if (!name || !position || !contactNumber) {
        console.log(`Skipping row ${i} due to missing essential data`);
        continue;
      }
      
      try {
        // Validate the data using the schema
        const memberData: InsertCommitteeMember = {
          serialNumber: serialNo,
          name,
          position,
          workArea,
          address,
          contactNumber
        };
        
        members.push(memberData);
      } catch (error) {
        console.error(`Error validating row ${i}:`, error);
      }
    }
    
    console.log(`Processed ${members.length} valid committee members`);
    
    if (members.length === 0) {
      console.error("No valid committee members found in Excel file");
      return;
    }
    
    // Check if we already have committee members in the database
    const existingCount = await db.select({ count: { value: db.fn.count() } })
      .from(db._.schema.committeeMembers);
    
    if (existingCount.length > 0 && existingCount[0].count && Number(existingCount[0].count.value) > 0) {
      console.log(`Found ${existingCount[0].count.value} existing committee members in the database`);
      
      // Check if --force flag is provided
      const forceMode = process.argv.includes("--force");
      
      if (!forceMode) {
        console.error("Database already contains committee members. Run with --force parameter to clear existing data.");
        return;
      }
      
      console.log("Clearing existing committee members as --force flag is present...");
      await db.delete(db._.schema.committeeMembers);
      console.log("Existing data cleared successfully.");
    }
    
    // Insert members into the database
    console.log("Inserting committee members into database...");
    const result = await storage.createManyCommitteeMembers(members);
    
    console.log(`Successfully imported ${result.count} committee members`);
    
  } catch (error) {
    console.error("Error processing Excel file:", error);
  }
}

// Run the import function
importCommitteeMembers();
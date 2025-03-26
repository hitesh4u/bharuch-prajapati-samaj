// Script to check Excel file structure
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as XLSX from 'xlsx';

// Get current file path in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function checkExcel() {
  try {
    // Check both Excel files
    const files = [
      '../attached_assets/Document from True.xlsx',
      '../attached_assets/members.xlsx'
    ];

    for (const file of files) {
      const filePath = path.resolve(path.join(__dirname, file));
      
      if (!fs.existsSync(filePath)) {
        console.log(`File not found: ${filePath}`);
        continue;
      }
      
      console.log(`\nAnalyzing file: ${path.basename(filePath)}`);
      console.log(`File size: ${fs.statSync(filePath).size} bytes`);

      // Read the Excel file
      const workbook = XLSX.read(fs.readFileSync(filePath));
      console.log(`Sheets in workbook: ${workbook.SheetNames.join(', ')}`);
      
      // Analyze each sheet
      for (const sheetName of workbook.SheetNames) {
        console.log(`\nAnalyzing sheet: ${sheetName}`);
        const sheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json(sheet);
        
        console.log(`Total rows: ${rows.length}`);
        
        if (rows.length > 0) {
          // Show sample of first row
          console.log(`\nSample row:`);
          console.log(JSON.stringify(rows[0], null, 2));
          
          // Show all column headers
          console.log(`\nColumn headers:`);
          console.log(Object.keys(rows[0]).join(', '));
        } else {
          console.log('No data found in sheet');
        }
      }
    }
  } catch (error) {
    console.error('Error checking Excel files:', error);
  }
}

// Execute the function
checkExcel().catch(console.error);
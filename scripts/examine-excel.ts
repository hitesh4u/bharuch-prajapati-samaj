// Simple script to examine Excel file structure
import * as fs from 'fs';
import * as path from 'path';
import XLSX from 'xlsx';

async function examineExcel() {
  try {
    console.log('Examining Excel file...');
    const filePath = './attached_assets/members.xlsx';
    const absPath = path.resolve(filePath);
    
    // Check if file exists
    if (!fs.existsSync(absPath)) {
      throw new Error(`File not found: ${absPath}`);
    }
    
    // Read Excel file 
    const workbook = XLSX.readFile(absPath);
    
    // Print sheet names
    console.log('Sheet names:', workbook.SheetNames);
    
    // For each sheet, show some sample data
    for (const sheetName of workbook.SheetNames) {
      console.log(`\n--- Sheet: ${sheetName} ---`);
      const worksheet = workbook.Sheets[sheetName];
      
      // Convert to JSON
      const rows = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet);
      
      // Show number of rows
      console.log(`Total rows: ${rows.length}`);
      
      // Show headers (keys of first row)
      if (rows.length > 0) {
        console.log('Column headers:', Object.keys(rows[0]).join(', '));
        
        // Show first 3 rows as sample
        console.log('Sample data (first 3 rows):');
        for (let i = 0; i < Math.min(3, rows.length); i++) {
          console.log(`Row ${i + 1}:`, JSON.stringify(rows[i], null, 2));
        }
      } else {
        console.log('No data in this sheet');
      }
    }
  } catch (error) {
    console.error('Error examining Excel file:', error);
  }
}

// Run the function
examineExcel()
  .then(() => {
    console.log('Examination completed.');
    process.exit(0);
  })
  .catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
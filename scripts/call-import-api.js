// This script makes a direct API call to the import members endpoint
import fs from 'fs';
import fetch from 'node-fetch';
import FormData from 'form-data';
import path from 'path';
import { fileURLToPath } from 'url';

// Get current file directory in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function importMembers() {
  try {
    console.log('Starting import process...');
    
    // Path to the Excel file
    const filePath = path.resolve(path.join(__dirname, '../attached_assets/members.xlsx'));
    
    if (!fs.existsSync(filePath)) {
      console.error(`File not found: ${filePath}`);
      return;
    }
    
    // Create form data
    const form = new FormData();
    form.append('file', fs.createReadStream(filePath));
    
    // Make API call to import endpoint
    console.log('Calling import API endpoint...');
    const response = await fetch('http://localhost:5000/api/members/import', {
      method: 'POST',
      body: form,
      headers: {
        // Add authentication headers if needed
        // 'Cookie': 'your-auth-cookie'
      }
    });
    
    const result = await response.json();
    
    if (result.success) {
      console.log('Import successful!');
      console.log(`Imported ${result.imported} members`);
      
      if (result.errors && result.errors.length > 0) {
        console.log(`${result.errors.length} errors occurred:`);
        result.errors.forEach((error, index) => {
          console.log(`  Error ${index + 1}: ${error}`);
        });
      }
    } else {
      console.error('Import failed:', result.error);
    }
  } catch (error) {
    console.error('Error during import:', error);
  }
}

importMembers().catch(console.error);
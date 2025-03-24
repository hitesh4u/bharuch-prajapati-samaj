// This script directly imports member data from Excel file
import * as fs from 'fs';
import * as path from 'path';
import XLSX from 'xlsx';
import { db } from '../server/db';
import { members, InsertMember } from '../shared/schema';
import { OpenAI } from 'openai';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Function to pause execution
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Function to translate text from Gujarati to English
async function translateText(text: string): Promise<string> {
  if (!text || text.trim() === '') return '';
  
  try {
    console.log(`Translating: "${text}"`);
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are a translator from Gujarati to English. Translate the given text accurately. Preserve original case formatting."
        },
        {
          role: "user",
          content: `Translate the following Gujarati text to English: "${text}"`
        }
      ],
      temperature: 0.3,
      max_tokens: 100,
    });

    // Add a short delay between API calls to avoid rate limits
    await sleep(500);
    
    return completion.choices[0].message.content?.trim() || '';
  } catch (error) {
    console.error('Translation error:', error);
    return text; // Return original text if translation fails
  }
}

// Main function
async function importMembers() {
  const result = { imported: 0, errors: [] as string[] };
  
  try {
    console.log('Starting direct import of members from Excel file...');
    const filePath = '../attached_assets/members.xlsx'; // Path relative to scripts directory
    const absPath = path.resolve(filePath);
    
    // Check if file exists
    if (!fs.existsSync(absPath)) {
      throw new Error(`File not found: ${absPath}`);
    }
    
    console.log(`Reading Excel file: ${absPath}`);
    
    // Read Excel file 
    const workbook = XLSX.readFile(absPath);
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet);

    // Let's see what column headers we have
    console.log('Column headers:', Object.keys(rows[0] || {}).join(', '));
    
    console.log(`Found ${rows.length} rows in Excel file`);
    
    // Skip the first row which contains column headers
    if (rows.length > 0) {
      console.log('Skipping first row (headers)');
    }
    
    // Process in batches to avoid timeout
    const BATCH_SIZE = 50; // Using larger batch size since we're not making API calls
    // Start from approximately the 631st record (630 already imported)
    // Excel file has a header row, so need to calculate correct starting position
    const STARTING_ROW = 631; // We'll start from this row in the Excel file (1-based)
    const startingIndex = STARTING_ROW; // Convert to 0-based index for the rows array
    console.log(`Starting import from record #${STARTING_ROW}`);
    
    // Process rows from the starting index
    for (let batchStart = startingIndex; batchStart < rows.length; batchStart += BATCH_SIZE) {
      const batchEnd = Math.min(batchStart + BATCH_SIZE, rows.length);
      console.log(`\n--- Processing batch ${batchStart} to ${batchEnd} ---`);
      
      // Process each row in the current batch
      for (let i = batchStart; i < batchEnd; i++) {
        const row = rows[i];
        
        // Skip empty rows
        if (!row || Object.keys(row).length === 0) {
          result.errors.push(`Row ${i + 1}: Empty row, skipped`);
          continue;
        }
        
        try {
          // Extract data from the row based on the actual Excel column structure
          // Sheet1 format: first row has headers in Gujarati
          // Main name column is "__EMPTY_1" (Column: "સભ્યોના નામ" - Member name)
          const fullName = String(row['__EMPTY_1'] || '');
          
          // Parse the full name into parts
          // Format is typically "પ્રજાપતિ રાકેશભાઈ રણજીતભાઈ" (Surname FirstName FatherName)
          let nameGuj = '';
          let fatherNameGuj = '';
          let surnameGuj = '';
          
          // Simple parsing logic for Gujarati names
          const nameParts = fullName.split(' ');
          if (nameParts.length >= 3) {
            // If we have 3+ parts, assume format: Surname FirstName FatherName
            surnameGuj = nameParts[0];
            nameGuj = nameParts[1];
            fatherNameGuj = nameParts[2];
          } else if (nameParts.length === 2) {
            // If only 2 parts, assume FirstName LastName
            nameGuj = nameParts[0];
            surnameGuj = nameParts[1];
          } else {
            // Just use what we have
            nameGuj = fullName;
          }
          
          // Mother's name not available in this dataset
          const motherNameGuj = '';
          
          // Extract other fields
          const address = String(row['__EMPTY_2'] || ''); // "રહેઠાણ" (Address)
          const mobileNo = row['__EMPTY_3'] ? String(row['__EMPTY_3']) : ''; // "મોબાઈલ નંબર" (Mobile Number)
          const phoneNo = ''; // Not in this dataset
          const email = ''; // Not in this dataset
          
          // Birth date and education/business
          const birthDate = row['__EMPTY_5'] ? String(row['__EMPTY_5']) : null; // "જન્મ તારીખ" (Birth Date)
          const educationBusiness = String(row['__EMPTY_4'] || ''); // "શૈક્ષણિક લાયકાત / વ્યવસાય" (Education/Business)
          
          // Try to separate education and business
          let education = '';
          let business = '';
          if (educationBusiness.includes('/')) {
            const parts = educationBusiness.split('/');
            education = parts[0].trim();
            business = parts[1].trim();
          } else {
            education = educationBusiness;
          }
          
          const bloodGroup = String(row['__EMPTY_6'] || ''); // "બ્લડ ગ્રુપ" (Blood Group)
          const businessAddress = ''; // Not in this dataset
          const nativePlace = ''; // Not in this dataset
          
          console.log(`Processing row ${i + 1}: ${nameGuj}`);
          
          // Skip OpenAI translation due to quota exceeded
          console.log('OpenAI quota exceeded, skipping translation...');
          // Just use Gujarati values without translation for now
          const nameEng = nameGuj;
          const fatherNameEng = fatherNameGuj;
          const surnameEng = surnameGuj;
          const motherNameEng = motherNameGuj;
          
          // Create member object
          const member: InsertMember = {
            nameGuj,
            nameEng,
            fatherNameGuj,
            fatherNameEng,
            surnameGuj,
            surnameEng,
            address,
            mobileNo,
            phoneNo,
            email,
            birthDate,
            bloodGroup,
            education,
            business,
            businessAddress,
            motherNameGuj,
            motherNameEng,
            nativePlace,
            importedFrom: 'Excel Import'
          };
          
          // Insert directly into database
          console.log('Inserting into database:', member.nameEng);
          await db.insert(members).values(member);
          result.imported++;
          
          console.log(`Imported row ${i + 1}: ${nameGuj} (${nameEng})`);
        } catch (error: any) {
          console.error(`Error processing row ${i + 1}:`, error);
          result.errors.push(`Row ${i + 1}: ${error.message || 'Unknown error'}`);
        }
      }
      
      // Brief pause between batches
      console.log(`Completed batch. Imported ${result.imported} members so far.`);
      await sleep(500);
    }
    
    console.log('\nImport completed.');
    console.log(`Successfully imported ${result.imported} members.`);
    
    if (result.errors.length > 0) {
      console.log(`${result.errors.length} errors occurred during import:`);
      result.errors.forEach((error, index) => {
        console.log(`Error ${index + 1}: ${error}`);
      });
    }
  } catch (error: any) {
    console.error('Import failed:', error);
  }
}

// Run the import
importMembers()
  .then(() => {
    console.log('Import process completed.');
    process.exit(0);
  })
  .catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
  });
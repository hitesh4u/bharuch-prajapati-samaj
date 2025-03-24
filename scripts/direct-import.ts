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
          content: "You are a translator from Gujarati to English. Translate the given text accurately."
        },
        {
          role: "user",
          content: `Translate the following Gujarati text to English: "${text}"`
        }
      ],
      temperature: 0.3,
      max_tokens: 100,
    });

    return completion.choices[0].message.content?.trim() || '';
  } catch (error) {
    console.error('Translation error:', error);
    return text; // Return original text if translation fails
  }
}

// Main function
async function importMembers() {
  const result = { imported: 0, errors: [] };
  
  try {
    console.log('Starting direct import of members from Excel file...');
    const filePath = './attached_assets/members.xlsx';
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
    
    // Process in batches to avoid timeout
    const BATCH_SIZE = 10;
    const MAX_ROWS = 30; // Limit to first 30 rows for testing
    for (let batchStart = 0; batchStart < Math.min(rows.length, MAX_ROWS); batchStart += BATCH_SIZE) {
      const batchEnd = Math.min(batchStart + BATCH_SIZE, rows.length);
      console.log(`\n--- Processing batch ${batchStart+1} to ${batchEnd} ---`);
      
      // Process each row in the current batch
      for (let i = batchStart; i < batchEnd; i++) {
        const row = rows[i];
        
        // Skip empty rows
        if (!row || Object.keys(row).length === 0) {
          result.errors.push(`Row ${i + 1}: Empty row, skipped`);
          continue;
        }
        
        try {
          // Extract data from the row - using the actual column headers from the Excel file
          const nameGuj = String(row['નામ'] || '');
          const fatherNameGuj = String(row['પિતાનું નામ'] || '');
          const surnameGuj = String(row['અટક'] || '');
          const motherNameGuj = String(row['માતાનું નામ'] || '');
          const address = String(row['સરનામું'] || '');
          const mobileNo = String(row['મોબાઈલ નંબર'] || '');
          const phoneNo = String(row['ફોન નંબર'] || '');
          const email = String(row['ઈમેલ'] || '');
          const birthDate = row['જન્મ તારીખ'] ? String(row['જન્મ તારીખ']) : null;
          const bloodGroup = String(row['બ્લડ ગ્રુપ'] || '');
          const education = String(row['અભ્યાસ'] || '');
          const business = String(row['વ્યવસાય'] || '');
          const businessAddress = String(row['વ્યવસાયનું સરનામું'] || '');
          const nativePlace = String(row['મૂળ વતન'] || '');
          
          console.log(`Processing row ${i + 1}: ${nameGuj}`);
          
          // Only translate if we have data to translate
          const nameEng = nameGuj ? await translateText(nameGuj) : '';
          const fatherNameEng = fatherNameGuj ? await translateText(fatherNameGuj) : '';
          const surnameEng = surnameGuj ? await translateText(surnameGuj) : '';
          const motherNameEng = motherNameGuj ? await translateText(motherNameGuj) : '';
          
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
      
      // Pause between batches to prevent timeout
      console.log(`Completed batch. Imported ${result.imported} members so far.`);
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
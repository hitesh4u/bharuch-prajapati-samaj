import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';
import { db } from '../db';
import { members, InsertMember } from '../../shared/schema';
import { OpenAI } from 'openai';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Function to translate text from Gujarati to English
async function translateText(text: string): Promise<string> {
  if (!text || text.trim() === '') return '';
  
  try {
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

// Function to read and process Excel file
export async function importMembersFromExcel(filePath: string): Promise<{
  imported: number,
  errors: string[]
}> {
  try {
    const result = { imported: 0, errors: [] };
    const absPath = path.resolve(filePath);
    
    // Check if file exists
    if (!fs.existsSync(absPath)) {
      throw new Error(`File not found: ${absPath}`);
    }

    // Read Excel file
    const workbook = XLSX.readFile(absPath);
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet);

    console.log(`Found ${rows.length} rows in Excel file`);

    // Process each row
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      
      // Skip empty rows
      if (!row || Object.keys(row).length === 0) {
        result.errors.push(`Row ${i + 1}: Empty row, skipped`);
        continue;
      }

      try {
        // Extract Gujarati data from the row
        // Note: Column names here should match your Excel column headers
        const nameGuj = row['Name (Gujarati)'] || '';
        const fatherNameGuj = row['Father Name (Gujarati)'] || '';
        const surnameGuj = row['Surname (Gujarati)'] || '';
        const motherNameGuj = row['Mother Name (Gujarati)'] || '';
        const address = row['Address'] || '';
        const mobileNo = String(row['Mobile No'] || '');
        const phoneNo = String(row['Phone No'] || '');
        const email = row['Email'] || '';
        const birthDate = row['Birth Date'] ? new Date(row['Birth Date']) : null;
        const bloodGroup = row['Blood Group'] || '';
        const education = row['Education'] || '';
        const business = row['Business'] || '';
        const businessAddress = row['Business Address'] || '';
        const nativePlace = row['Native Place'] || '';

        // Translate Gujarati text to English
        const nameEng = await translateText(nameGuj);
        const fatherNameEng = await translateText(fatherNameGuj);
        const surnameEng = await translateText(surnameGuj);
        const motherNameEng = await translateText(motherNameGuj);

        // Create member object
        const member: Omit<InsertMember, 'id'> = {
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

        // Insert into database
        await db.insert(members).values(member);
        result.imported++;
        
        console.log(`Imported row ${i + 1}: ${nameGuj} (${nameEng})`);
      } catch (error) {
        console.error(`Error processing row ${i + 1}:`, error);
        result.errors.push(`Row ${i + 1}: ${error.message}`);
      }
    }

    return result;
  } catch (error) {
    console.error('Import error:', error);
    throw error;
  }
}

// Function to get column headers from Excel file
export async function getExcelColumnHeaders(filePath: string): Promise<string[]> {
  try {
    const absPath = path.resolve(filePath);
    
    // Check if file exists
    if (!fs.existsSync(absPath)) {
      throw new Error(`File not found: ${absPath}`);
    }

    // Read Excel file
    const workbook = XLSX.readFile(absPath);
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, { header: 1 });

    // Return first row as headers
    if (rows.length > 0 && Array.isArray(rows[0])) {
      return rows[0] as string[];
    }

    return [];
  } catch (error) {
    console.error('Error getting Excel headers:', error);
    throw error;
  }
}
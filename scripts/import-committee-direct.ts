import { pool } from "../server/db";
import * as path from "path";
import * as fs from "fs";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

// Helper function to execute a Python script
async function runPythonScript(scriptPath: string): Promise<string> {
  try {
    const { stdout, stderr } = await execAsync(`python ${scriptPath}`);
    if (stderr) {
      console.error(`Python script error: ${stderr}`);
    }
    return stdout;
  } catch (error) {
    console.error("Error executing Python script:", error);
    throw error;
  }
}

// Main function to import committee members
async function importCommitteeMembers() {
  try {
    console.log("Starting committee members import...");
    
    // Create a temporary Python script to read Excel file
    const pythonScriptPath = path.resolve("temp_excel_reader.py");
    
    // Create Python script content to read Excel and output JSON
    const pythonScript = `
import pandas as pd
import json
import os
import sys

try:
    # Path to the Excel file
    excel_path = "attached_assets/Document from True (1).xlsx"
    
    # Check if file exists or find an alternative
    if not os.path.exists(excel_path):
        print(f"File {excel_path} not found", file=sys.stderr)
        
        # Look for any Excel files in attached_assets
        if os.path.exists("attached_assets"):
            excel_files = [f for f in os.listdir("attached_assets") if f.endswith(".xlsx") or f.endswith(".xls")]
            if excel_files:
                excel_path = os.path.join("attached_assets", excel_files[0])
                print(f"Using alternative file: {excel_path}", file=sys.stderr)
            else:
                print("No Excel files found in attached_assets", file=sys.stderr)
                sys.exit(1)
        else:
            print("attached_assets directory not found", file=sys.stderr)
            # Look in current directory
            excel_files = [f for f in os.listdir(".") if f.endswith(".xlsx") or f.endswith(".xls")]
            if excel_files:
                excel_path = excel_files[0]
                print(f"Using file from current directory: {excel_path}", file=sys.stderr)
            else:
                print("No Excel files found", file=sys.stderr)
                sys.exit(1)
    
    # Read the Excel file
    df = pd.read_excel(excel_path)
    
    # Skip the introductory rows by looking for the header row
    header_row = None
    for i in range(min(5, len(df))):
        row_str = str(df.iloc[i].values).lower()
        # Looking for header row containing position or name columns
        if "ક્રમ" in row_str or "નામ" in row_str or "હોદ્દો" in row_str:
            header_row = i
            break
    
    if header_row is None:
        print("Could not find header row", file=sys.stderr)
        sys.exit(1)
        
    # Adjust the dataframe to start from the header row
    if header_row > 0:
        # Set the header row as column names and skip the rows above it
        columns = df.iloc[header_row].tolist()
        df = df.iloc[header_row+1:].reset_index(drop=True)
        df.columns = columns
    
    # Map column names to standard names
    column_mapping = {}
    for col in df.columns:
        col_lower = str(col).lower()
        if "ક્રમ" in col_lower or "serial" in col_lower or "sr" in col_lower:
            column_mapping[col] = "serial_number"
        elif "નામ" in col_lower or "name" in col_lower:
            column_mapping[col] = "name"
        elif "હોદ્દો" in col_lower or "position" in col_lower or "designation" in col_lower:
            column_mapping[col] = "position"
        elif "કાર્યક્ષેત્ર" in col_lower or "work" in col_lower or "area" in col_lower:
            column_mapping[col] = "work_area"
        elif "રહેઠાણ" in col_lower or "address" in col_lower:
            column_mapping[col] = "address"
        elif "સંપર્ક" in col_lower or "contact" in col_lower or "phone" in col_lower or "mobile" in col_lower:
            column_mapping[col] = "contact_number"
    
    # Rename columns based on mapping
    df = df.rename(columns=column_mapping)
    
    # Ensure required columns exist
    required_columns = ["name", "position", "address", "contact_number"]
    missing_columns = [col for col in required_columns if col not in df.columns]
    
    if missing_columns:
        print(f"Missing required columns: {missing_columns}", file=sys.stderr)
        print(f"Available columns: {list(df.columns)}", file=sys.stderr)
        sys.exit(1)
    
    # Add serial_number if missing
    if "serial_number" not in df.columns:
        df["serial_number"] = range(1, len(df) + 1)
    
    # Add work_area if missing
    if "work_area" not in df.columns:
        df["work_area"] = ""
    
    # Convert all columns to string type
    for col in df.columns:
        df[col] = df[col].astype(str)
    
    # Remove rows with missing essential data
    df = df.dropna(subset=["name", "position", "contact_number"])
    
    # Clean the data
    for col in df.columns:
        df[col] = df[col].replace("nan", "").str.strip()
    
    # Convert to list of dictionaries
    members_data = df.to_dict(orient="records")
    
    # Output as JSON
    print(json.dumps(members_data))
    
except Exception as e:
    print(f"Error: {str(e)}", file=sys.stderr)
    sys.exit(1)
`;
    
    // Write the Python script to a temporary file
    fs.writeFileSync(pythonScriptPath, pythonScript);
    console.log("Created temporary Python script for Excel processing");
    
    // Run the Python script to get JSON data
    const jsonOutput = await runPythonScript(pythonScriptPath);
    
    // Parse the JSON data
    const committeeMembers = JSON.parse(jsonOutput);
    console.log(`Parsed ${committeeMembers.length} committee members from Excel`);
    
    // Clean up the temporary Python script
    fs.unlinkSync(pythonScriptPath);
    
    // Check if we already have data in the committee_members table
    const existingResult = await pool.query('SELECT COUNT(*) FROM committee_members');
    const existingCount = parseInt(existingResult.rows[0].count);
    
    if (existingCount > 0) {
      const forceMode = process.argv.includes('--force');
      
      if (!forceMode) {
        console.error(`Found ${existingCount} existing committee members. Run with --force to clear them first.`);
        return;
      }
      
      console.log(`Clearing ${existingCount} existing committee members as --force flag is present...`);
      await pool.query('DELETE FROM committee_members');
      console.log("Cleared existing committee members data");
    }
    
    // Insert committee members into the database
    if (committeeMembers.length > 0) {
      const insertedCount = await insertCommitteeMembers(committeeMembers);
      console.log(`Successfully imported ${insertedCount} committee members`);
    } else {
      console.error("No committee members to import");
    }
    
  } catch (error) {
    console.error("Error importing committee members:", error);
  } finally {
    // Close the database connection
    await pool.end();
  }
}

// Function to insert committee members into the database
async function insertCommitteeMembers(members: any[]): Promise<number> {
  const client = await pool.connect();
  let insertedCount = 0;
  
  try {
    await client.query('BEGIN');
    
    for (const member of members) {
      // Convert serial_number to integer
      const serialNumber = parseInt(member.serial_number) || 0;
      
      // Ensure we have required fields
      if (!member.name || !member.position || !member.contact_number) {
        console.log(`Skipping member due to missing required fields: ${JSON.stringify(member)}`);
        continue;
      }
      
      // Insert the committee member
      await client.query(
        `INSERT INTO committee_members 
         (serial_number, name, position, work_area, address, contact_number, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())`,
        [
          serialNumber,
          member.name,
          member.position,
          member.work_area || '',
          member.address || '',
          member.contact_number
        ]
      );
      
      insertedCount++;
    }
    
    await client.query('COMMIT');
    return insertedCount;
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error("Error inserting committee members:", error);
    throw error;
  } finally {
    client.release();
  }
}

// Run the import function
importCommitteeMembers();
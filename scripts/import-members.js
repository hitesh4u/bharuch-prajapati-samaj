import { importMembersFromExcel } from '../server/utils/excel-importer.js';

async function main() {
  try {
    console.log('Starting import of members from Excel file...');
    const excelPath = './attached_assets/members.xlsx';
    const result = await importMembersFromExcel(excelPath);
    
    console.log('Import completed.');
    console.log(`Successfully imported ${result.imported} members.`);
    
    if (result.errors.length > 0) {
      console.log(`${result.errors.length} errors occurred during import:`);
      result.errors.forEach((error, index) => {
        console.log(`Error ${index + 1}: ${error}`);
      });
    }
  } catch (error) {
    console.error('Import failed:', error);
  }
}

main().then(() => process.exit(0)).catch(err => {
  console.error(err);
  process.exit(1);
});
import pandas as pd
import os
import sys

# List all files in the current directory
print("Listing all files in the current directory:")
for file in os.listdir('.'):
    print(file)

# Check if the Excel file exists in the specified path
excel_path = "attached_assets/Document from True (1).xlsx"
if not os.path.exists(excel_path):
    print(f"Error: File {excel_path} not found.")
    # Look for any xlsx files
    xlsx_files = [f for f in os.listdir('.') if f.endswith('.xlsx')]
    if xlsx_files:
        print(f"Found these Excel files instead: {xlsx_files}")
        excel_path = xlsx_files[0]
        print(f"Using {excel_path} instead.")
    else:
        xlsx_files = [f for f in os.listdir('./attached_assets') if f.endswith('.xlsx')] if os.path.exists('./attached_assets') else []
        if xlsx_files:
            excel_path = f"./attached_assets/{xlsx_files[0]}"
            print(f"Found Excel file in attached_assets: {excel_path}")
        else:
            print("No Excel files found.")
            sys.exit(1)

try:
    # Read the Excel file
    print(f"Reading Excel file from {excel_path}...")
    df = pd.read_excel(excel_path)
    
    # Print the column names
    print("\nColumn Names:")
    print(df.columns.tolist())
    
    # Print the first few rows to understand the structure
    print("\nFirst 5 rows of data:")
    print(df.head(5).to_string())
    
    # Print the number of rows in the file
    print(f"\nTotal number of rows: {len(df)}")
    
except Exception as e:
    print(f"Error reading Excel file: {e}")
// Simple Express server for testing
import express from 'express';
import { z } from 'zod';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3333;

// Enable JSON parsing middleware
app.use(express.json());
app.use(express.static(__dirname));

// Our fixed search donor schema for testing
const searchDonorSchema = z.object({
  name: z.string()
    .max(100, "Name search cannot exceed 100 characters")
    .transform(val => val.trim())
    .optional(),
    
  bloodType: z.string()
    .max(5, "Blood type cannot exceed 5 characters")
    .transform(val => val.toUpperCase())
    .optional(),
    
  location: z.string()
    .max(50, "Location search cannot exceed 50 characters")
    .transform(val => val.trim())
    .optional(),
});

// The old search donor schema with strict regex for comparison
const oldSearchDonorSchema = z.object({
  name: z.string()
    .max(100, "Name search cannot exceed 100 characters")
    .regex(/^[A-Za-z\s\.]*$/, "Name search should only contain letters, spaces and periods")
    .transform(val => val.trim())
    .optional(),
    
  location: z.string()
    .max(50, "Location search cannot exceed 50 characters")
    .regex(/^[A-Za-z\s-]*$/, "Location should only contain letters, spaces and hyphens")
    .transform(val => val.trim())
    .optional(),
});

// Demo data for testing
const donors = [
  { id: 1, name: "પ્રજાપતિ હિતેશ", bloodType: "A+", contact: "+919876543210", location: "ભરૂચ", age: "32", sex: "M", isActive: true },
  { id: 2, name: "પ્રજાપતિ રમેશ", bloodType: "B+", contact: "+919876543211", location: "અંકલેશ્વર", age: "45", sex: "M", isActive: true },
  { id: 3, name: "પ્રજાપતિ સંજય", bloodType: "O+", contact: "+919876543212", location: "ભરૂચ", age: "28", sex: "M", isActive: true },
  { id: 4, name: "પ્રજાપતિ કિરણ", bloodType: "AB+", contact: "+919876543213", location: "વડોદરા", age: "35", sex: "F", isActive: true },
  { id: 5, name: "John Smith", bloodType: "A-", contact: "+919876543214", location: "Mumbai", age: "40", sex: "M", isActive: true },
  { id: 6, name: "Jane Doe", bloodType: "O-", contact: "+919876543215", location: "Delhi", age: "38", sex: "F", isActive: true }
];

// POST endpoint for donor search
app.post('/api/donors/search', (req, res) => {
  console.log('Received search request:', req.body);
  
  try {
    // Validate with new schema
    const validatedData = searchDonorSchema.parse(req.body);
    console.log('Validation passed with new schema:', validatedData);
    
    // Try to validate with old schema to show difference
    try {
      oldSearchDonorSchema.parse(req.body);
      console.log('Old schema validation also passed');
    } catch (oldError) {
      console.log('Old schema validation would have failed:', oldError.message);
    }
    
    // Apply filters
    let results = [...donors];
    
    if (validatedData.name) {
      results = results.filter(donor => 
        donor.name.toLowerCase().includes(validatedData.name.toLowerCase())
      );
    }
    
    if (validatedData.location) {
      results = results.filter(donor => 
        donor.location.toLowerCase().includes(validatedData.location.toLowerCase())
      );
    }
    
    if (validatedData.bloodType) {
      results = results.filter(donor => 
        donor.bloodType === validatedData.bloodType
      );
    }
    
    // Return results
    res.json({
      success: true,
      message: 'Search completed successfully',
      data: results,
      count: results.length
    });
    
  } catch (error) {
    console.error('Validation error:', error.message);
    res.status(400).json({
      success: false,
      message: 'Validation error',
      error: error.message
    });
  }
});

// GET endpoint for the test interface
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'test-page.html'));
});

// Start the server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Simple server running at http://0.0.0.0:${PORT}`);
});
// This script tests the donor search schema with Gujarati characters
import { z } from 'zod';

// Original search schema with regex pattern (previous version)
const oldSearchDonorSchema = z.object({
  name: z.string()
    .max(100, "Name search cannot exceed 100 characters")
    .regex(/^[A-Za-z\s\.]*$/, "Name search should only contain letters, spaces and periods")
    .transform(val => val.trim())
    .optional(),
    
  bloodType: z.string()
    .max(5, "Blood type cannot exceed 5 characters")
    .transform(val => val.toUpperCase())
    .optional(),
    
  location: z.string()
    .max(50, "Location search cannot exceed 50 characters")
    .regex(/^[A-Za-z\s-]*$/, "Location should only contain letters, spaces and hyphens")
    .transform(val => val.trim())
    .optional(),
    
  sex: z.string()
    .transform(val => val.toUpperCase())
    .optional(),
    
  ageRange: z.object({
    min: z.number().int().min(18).max(70).optional(),
    max: z.number().int().min(18).max(70).optional(),
  })
  .optional(),
});

// New search schema without regex validation (current version)
const newSearchDonorSchema = z.object({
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
    
  sex: z.string()
    .transform(val => val.toUpperCase())
    .optional(),
    
  ageRange: z.object({
    min: z.number().int().min(18).max(70).optional(),
    max: z.number().int().min(18).max(70).optional(),
  })
  .optional(),
});

console.log("Testing donor search schema with Gujarati characters");
console.log("===================================================\n");

// Test name field with Gujarati characters
const testCase1 = { name: "પ્રજાપતિ" };
console.log("Test case 1: Gujarati name search");
console.log(`Input: ${JSON.stringify(testCase1)}`);
try {
  const result = newSearchDonorSchema.parse(testCase1);
  console.log(`Result: ${JSON.stringify(result)}`);
  console.log("Test passed: ✅\n");
} catch (error) {
  console.log("Test failed: ❌");
  console.log("Error:", error);
}

// Test location field with Gujarati characters
const testCase2 = { location: "ભરૂચ" };
console.log("Test case 2: Gujarati location search");
console.log(`Input: ${JSON.stringify(testCase2)}`);
try {
  const result = newSearchDonorSchema.parse(testCase2);
  console.log(`Result: ${JSON.stringify(result)}`);
  console.log("Test passed: ✅\n");
} catch (error) {
  console.log("Test failed: ❌");
  console.log("Error:", error);
}

// Test multiple fields with Gujarati characters
const testCase3 = { name: "પ્રજાપતિ", location: "ભરૂચ", bloodType: "A+" };
console.log("Test case 3: Multiple fields with Gujarati characters");
console.log(`Input: ${JSON.stringify(testCase3)}`);
try {
  const result = newSearchDonorSchema.parse(testCase3);
  console.log(`Result: ${JSON.stringify(result)}`);
  console.log("Test passed: ✅\n");
} catch (error) {
  console.log("Test failed: ❌");
  console.log("Error:", error);
}

// Now test the old schema to show that it would have failed
console.log("Comparing with old validation (with regex restrictions):");
console.log("===================================================");
try {
  oldSearchDonorSchema.parse(testCase3);
  console.log("❌ Old validation incorrectly passed for Gujarati characters");
} catch (error) {
  console.log("✅ Old validation correctly failed for Gujarati characters with error:");
  console.log("   " + JSON.stringify(error.errors, null, 2));
}
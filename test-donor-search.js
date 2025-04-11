// Test script to verify that our search donor schema works with Gujarati characters
import { z } from 'zod';

// Recreate our search donor schema for testing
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

// Test with Gujarati characters
const testCases = [
  // Test case 1: Gujarati name
  {
    input: { name: "પ્રજાપતિ" },
    expectedResult: true,
    description: "Gujarati name search"
  },
  // Test case 2: Gujarati location
  {
    input: { location: "ભરૂચ" },
    expectedResult: true,
    description: "Gujarati location search"
  },
  // Test case 3: Multiple fields with Gujarati characters
  {
    input: { 
      name: "પ્રજાપતિ",
      location: "ભરૂચ",
      bloodType: "A+"
    },
    expectedResult: true,
    description: "Multiple fields with Gujarati characters"
  }
];

// Run tests
console.log("Testing donor search schema with Gujarati characters");
console.log("===================================================");

let allTestsPassed = true;

testCases.forEach((testCase, index) => {
  console.log(`\nTest case ${index + 1}: ${testCase.description}`);
  console.log(`Input: ${JSON.stringify(testCase.input)}`);
  
  try {
    const result = searchDonorSchema.parse(testCase.input);
    console.log(`Result: ${JSON.stringify(result)}`);
    console.log(`Test passed: ${true === testCase.expectedResult ? '✅' : '❌'}`);
    if (true !== testCase.expectedResult) {
      allTestsPassed = false;
    }
  } catch (error) {
    console.log(`Validation error: ${error.message}`);
    console.log(`Test passed: ${false === testCase.expectedResult ? '✅' : '❌'}`);
    if (false !== testCase.expectedResult) {
      allTestsPassed = false;
    }
  }
});

console.log("\n===================================================");
console.log(`Overall test result: ${allTestsPassed ? '✅ All tests passed' : '❌ Some tests failed'}`);

// Function to compare with old validation
function wouldOldValidationFail() {
  console.log("\n\nComparing with old validation (with regex restrictions):");
  console.log("===================================================");
  
  // Recreate the old schema with regex validation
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
  
  let testCase = { name: "પ્રજાપતિ", location: "ભરૂચ" };
  
  try {
    oldSearchDonorSchema.parse(testCase);
    console.log("❌ Old validation unexpectedly passed for Gujarati characters");
    return false;
  } catch (error) {
    console.log("✅ Old validation correctly failed for Gujarati characters with error:");
    console.log(`   ${error.message}`);
    return true;
  }
}

wouldOldValidationFail();
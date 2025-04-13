import { z } from 'zod';

// Original regex pattern that was causing the issue
const oldNameRegex = /^[a-zA-Z\s]+$/;
const oldLocationRegex = /^[a-zA-Z\s.,]+$/;

// Create a function that simulates the donor search validation
function validateWithRegex(name, location) {
  try {
    if (name && !oldNameRegex.test(name)) {
      console.log(`❌ Validation FAILED for name: "${name}" with old regex pattern`);
      return false;
    }
    
    if (location && !oldLocationRegex.test(location)) {
      console.log(`❌ Validation FAILED for location: "${location}" with old regex pattern`);
      return false;
    }
    
    console.log(`✅ Validation PASSED for name: "${name}" and location: "${location}" with old regex pattern`);
    return true;
  } catch (error) {
    console.error('Error in validation:', error);
    return false;
  }
}

// Create a function that simulates the updated validation without regex
function validateWithoutRegex(name, location) {
  try {
    // For the new approach, we just check if it's a string
    if (name && typeof name !== 'string') {
      console.log(`❌ Validation FAILED for name: "${name}" with new validation (no regex)`);
      return false;
    }
    
    if (location && typeof location !== 'string') {
      console.log(`❌ Validation FAILED for location: "${location}" with new validation (no regex)`);
      return false;
    }
    
    console.log(`✅ Validation PASSED for name: "${name}" and location: "${location}" with new validation (no regex)`);
    return true;
  } catch (error) {
    console.error('Error in validation:', error);
    return false;
  }
}

// Test data with both English and Gujarati text
const testData = [
  { name: 'John Smith', location: 'New York' },
  { name: 'પ્રજાપતિ', location: 'ભરૂચ' },
  { name: 'Hitesh પ્રજાપતિ', location: 'Bharuch ભરૂચ' },
  { name: 'રમેશ', location: 'અંકલેશ્વર' },
];

console.log('============ Testing with old regex validation ============');
testData.forEach(data => {
  console.log(`\nTesting: ${JSON.stringify(data)}`);
  validateWithRegex(data.name, data.location);
});

console.log('\n\n============ Testing with new validation (no regex) ============');
testData.forEach(data => {
  console.log(`\nTesting: ${JSON.stringify(data)}`);
  validateWithoutRegex(data.name, data.location);
});

// Create a simulation of the Zod schema we've updated
const oldSearchDonorSchema = z.object({
  name: z.string().regex(/^[a-zA-Z\s]+$/).optional(),
  location: z.string().regex(/^[a-zA-Z\s.,]+$/).optional(),
  bloodType: z.string().optional(),
});

const newSearchDonorSchema = z.object({
  name: z.string().optional(),
  location: z.string().optional(),
  bloodType: z.string().optional(),
});

console.log('\n\n============ Testing with old Zod schema ============');
testData.forEach(data => {
  console.log(`\nTesting: ${JSON.stringify(data)}`);
  try {
    const result = oldSearchDonorSchema.safeParse(data);
    if (result.success) {
      console.log(`✅ Zod validation PASSED for: ${JSON.stringify(data)} with old schema`);
    } else {
      console.log(`❌ Zod validation FAILED for: ${JSON.stringify(data)} with old schema`);
      console.log(result.error.format());
    }
  } catch (error) {
    console.error('Error in Zod validation:', error);
  }
});

console.log('\n\n============ Testing with new Zod schema ============');
testData.forEach(data => {
  console.log(`\nTesting: ${JSON.stringify(data)}`);
  try {
    const result = newSearchDonorSchema.safeParse(data);
    if (result.success) {
      console.log(`✅ Zod validation PASSED for: ${JSON.stringify(data)} with new schema`);
    } else {
      console.log(`❌ Zod validation FAILED for: ${JSON.stringify(data)} with new schema`);
      console.log(result.error.format());
    }
  } catch (error) {
    console.error('Error in Zod validation:', error);
  }
});
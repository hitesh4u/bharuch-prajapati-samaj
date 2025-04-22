import dotenv from 'dotenv';
import { db } from '../server/db';
import { matrimonialProfiles } from '../shared/schema';
import { sendAdminNewProfileNotification } from '../server/utils/notifications';

// Load environment variables
dotenv.config();

async function createTestProfileInDatabase() {
  console.log('Creating a test matrimonial profile in the database...');
  
  try {
    // Generate random numbers for unique fields
    const randomNum = Math.floor(Math.random() * 1000000);
    
    // Create test profile data
    const profileData = {
      name: 'Test Profile From Script',
      gender: 'M',
      birthDate: '1998-06-12',
      birthTime: '10:30:00',
      birthPlace: 'Bharuch',
      height: "5'9\"",
      weight: '70 kg',
      bloodGroup: 'A+',
      education: 'Masters in Computer Science',
      occupation: 'Software Developer',
      income: '1800000',
      location: 'Bharuch',
      contact: `98765${randomNum}`.substring(0, 10), // Generate unique phone number
      email: `test${randomNum}@example.com`, // Generate unique email
      maritalStatus: 'single', // Fixed field name (camelCase)
      about: 'Test profile created to verify notification system', // Required field
      isVisible: false,
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
      uniqueId: `TEST-${Math.floor(Math.random() * 10000)}`
    };
    
    // Insert directly into database to bypass authentication
    const [profile] = await db
      .insert(matrimonialProfiles)
      .values([profileData]) // Wrap in array to match expected type
      .returning();
    
    console.log('Profile created successfully with ID:', profile.id);
    console.log('Profile details:', {
      id: profile.id,
      uniqueId: profile.uniqueId,
      name: profile.name
    });
    
    // Send notification
    console.log('Sending notification to admin...');
    const result = await sendAdminNewProfileNotification(profile);
    
    if (result) {
      console.log('✅ Successfully sent notification to admin!');
    } else {
      console.error('❌ Failed to send notification to admin');
    }
    
    return profile;
  } catch (error) {
    console.error('Error creating test profile:', error);
    throw error;
  }
}

// Run the function
createTestProfileInDatabase()
  .then(profile => {
    console.log('Test completed successfully:', profile.uniqueId);
    process.exit(0);
  })
  .catch(error => {
    console.error('Failed to create test profile:', error);
    process.exit(1);
  });
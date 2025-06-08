import fetch from 'node-fetch';

async function testValidationRemoval() {
  const baseUrl = 'http://localhost:5000';
  
  // Test 1: Register a new user
  console.log('Testing user registration...');
  const registerResponse = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: 'validationtest',
      password: 'testpass123',
      email: 'validation@test.com'
    })
  });
  
  const registerText = await registerResponse.text();
  console.log('Registration response status:', registerResponse.status);
  
  // Test 2: Login with the user
  console.log('\nTesting user login...');
  const loginResponse = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: 'validationtest',
      password: 'testpass123'
    })
  });
  
  const cookies = loginResponse.headers.get('set-cookie');
  console.log('Login response status:', loginResponse.status);
  console.log('Cookies received:', !!cookies);
  
  // Test 3: Create profile with minimal data (should work with validation removed)
  console.log('\nTesting profile creation with minimal data...');
  const profileData = {
    name: 'Test',
    gender: 'M'
  };
  
  const profileResponse = await fetch(`${baseUrl}/api/matrimonial/profiles`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Cookie': cookies || ''
    },
    body: JSON.stringify(profileData)
  });
  
  const profileResult = await profileResponse.text();
  console.log('Profile creation status:', profileResponse.status);
  console.log('Profile creation response:', profileResult);
  
  // Test 4: Create profile with incomplete data (should work with validation removed)
  console.log('\nTesting profile creation with incomplete fields...');
  const incompleteData = {
    name: '',
    email: 'invalid-email'
  };
  
  const incompleteResponse = await fetch(`${baseUrl}/api/matrimonial/profiles`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Cookie': cookies || ''
    },
    body: JSON.stringify(incompleteData)
  });
  
  const incompleteResult = await incompleteResponse.text();
  console.log('Incomplete profile status:', incompleteResponse.status);
  console.log('Incomplete profile response:', incompleteResult);
}

testValidationRemoval().catch(console.error);
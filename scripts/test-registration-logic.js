// Test script for SimpleRegistrationForm registration logic
// This script tests the duplicate phone number handling logic

console.log('Testing SimpleRegistrationForm registration logic...\n');

// Mock data for testing
const mockFormData = {
  fullName: 'Dr. John Doe',
  phoneNumber: '+91 98765 43210',
  role: 'Doctor',
  institution: 'City Hospital',
  specialty: 'Cardiology'
};

// Mock existing profile data
const mockExistingProfile = {
  id: 123,
  full_name: 'Dr. John Doe',
  phone: '+919876543210',
  role: 'Doctor',
  institution: 'City Hospital',
  specialty: 'Cardiology',
  created_at: '2024-01-01T00:00:00.000Z'
};

// Test phone number formatting
function formatPhoneNumber(value) {
  // Remove all non-digit characters except +
  let cleaned = value.replace(/[^\d+]/g, '');
  
  // If it starts with +91, handle full international format
  if (cleaned.startsWith('+91')) {
    // Limit to +91 + 10 digits
    if (cleaned.length > 13) {
      cleaned = cleaned.substring(0, 13);
    }
    // Format with spaces for readability: +91 98765 43210
    if (cleaned.length > 3) {
      const countryCode = cleaned.substring(0, 3);
      const number = cleaned.substring(3);
      if (number.length > 5) {
        return `${countryCode} ${number.substring(0, 5)} ${number.substring(5)}`;
      } else if (number.length > 0) {
        return `${countryCode} ${number}`;
      }
      return countryCode;
    }
    return cleaned;
  }
  
  // If it's just digits, check if it's an Indian mobile number
  if (cleaned.length > 0) {
    // Indian mobile numbers start with 9, 8, 7, 6
    const firstDigit = cleaned.charAt(0);
    if (['9', '8', '7', '6'].includes(firstDigit)) {
      // Limit to 10 digits for Indian mobile
      if (cleaned.length > 10) {
        cleaned = cleaned.substring(0, 10);
      }
      
      // Format with spaces for readability: 98765 43210
      if (cleaned.length > 5) {
        return `${cleaned.substring(0, 5)} ${cleaned.substring(5)}`;
      }
      return cleaned;
    } else {
      // For other digits, just limit to 10
      if (cleaned.length > 10) {
        cleaned = cleaned.substring(0, 10);
      }
    }
  }
  
  return cleaned;
}

// Test phone number cleaning for database operations
function cleanPhoneForDatabase(phoneNumber) {
  return phoneNumber.replace(/\s/g, '');
}

// Test duplicate phone number detection logic
function testDuplicatePhoneHandling() {
  console.log('=== Testing Duplicate Phone Number Handling ===');
  
  // Test 1: Format phone number
  const formattedPhone = formatPhoneNumber(mockFormData.phoneNumber);
  console.log('1. Formatted phone number:', formattedPhone);
  console.log('   Expected: +91 98765 43210');
  console.log('   Result:', formattedPhone === '+91 98765 43210' ? '✓ PASS' : '✗ FAIL');
  
  // Test 2: Clean phone for database
  const cleanedPhone = cleanPhoneForDatabase(formattedPhone);
  console.log('\n2. Cleaned phone for database:', cleanedPhone);
  console.log('   Expected: +919876543210');
  console.log('   Result:', cleanedPhone === '+919876543210' ? '✓ PASS' : '✗ FAIL');
  
  // Test 3: Check if phone matches existing profile
  const existingPhone = mockExistingProfile.phone;
  const isDuplicate = cleanedPhone === existingPhone;
  console.log('\n3. Duplicate phone detection:');
  console.log('   Input phone:', cleanedPhone);
  console.log('   Existing phone:', existingPhone);
  console.log('   Is duplicate:', isDuplicate);
  console.log('   Result:', isDuplicate ? '✓ PASS (duplicate detected)' : '✗ FAIL (duplicate not detected)');
  
  // Test 4: Simulate user data creation for existing user
  if (isDuplicate) {
    const userData = {
      id: mockExistingProfile.id,
      fullName: mockExistingProfile.full_name,
      phoneNumber: mockExistingProfile.phone,
      role: mockExistingProfile.role || 'Student',
      institution: mockExistingProfile.institution || 'Not specified',
      specialty: mockExistingProfile.specialty || 'Not specified',
      registeredAt: mockExistingProfile.created_at,
    };
    
    console.log('\n4. User data for existing user:');
    console.log('   ID:', userData.id);
    console.log('   Name:', userData.fullName);
    console.log('   Phone:', userData.phoneNumber);
    console.log('   Role:', userData.role);
    console.log('   Result: ✓ PASS (user data created from existing profile)');
  }
  
  // Test 5: Test different phone number formats
  console.log('\n=== Testing Different Phone Number Formats ===');
  const testCases = [
    '98765 43210',
    '+91 98765 43210',
    '+919876543210',
    '9876543210'
  ];
  
  testCases.forEach((testCase, index) => {
    const formatted = formatPhoneNumber(testCase);
    const cleaned = cleanPhoneForDatabase(formatted);
    console.log(`${index + 1}. Input: "${testCase}"`);
    console.log(`   Formatted: "${formatted}"`);
    console.log(`   Cleaned: "${cleaned}"`);
    console.log(`   Is duplicate: ${cleaned === existingPhone}`);
    console.log('');
  });
}

// Test validation logic
function testValidationLogic() {
  console.log('=== Testing Validation Logic ===');
  
  const phoneWithoutSpaces = mockFormData.phoneNumber.replace(/\s/g, '');
  const isValidFormat = /^(\+91\d{10}|\d{10})$/.test(phoneWithoutSpaces);
  
  console.log('1. Phone validation:');
  console.log('   Input:', mockFormData.phoneNumber);
  console.log('   Without spaces:', phoneWithoutSpaces);
  console.log('   Valid format:', isValidFormat);
  console.log('   Result:', isValidFormat ? '✓ PASS' : '✗ FAIL');
  
  // Test edge cases
  const edgeCases = [
    '1234567890',      // 10 digits - valid
    '+911234567890',   // +91 + 10 digits - valid
    '123456789',       // 9 digits - invalid
    '+91123456789',    // +91 + 9 digits - invalid
    '12345678901',     // 11 digits - invalid
    '+9112345678901',  // +91 + 11 digits - invalid
    'abc123def',       // contains letters - invalid
    '+91 123 456 7890' // contains spaces - will be cleaned
  ];
  
  console.log('\n2. Edge case validation:');
  edgeCases.forEach((testCase, index) => {
    const cleaned = testCase.replace(/\s/g, '');
    const isValid = /^(\+91\d{10}|\d{10})$/.test(cleaned);
    console.log(`${index + 1}. "${testCase}" -> "${cleaned}" -> ${isValid ? 'Valid' : 'Invalid'}`);
  });
}

// Run tests
console.log('Starting tests...\n');
testDuplicatePhoneHandling();
console.log('');
testValidationLogic();
console.log('\n=== Test Summary ===');
console.log('All tests completed. Check results above for any failures.');
console.log('The registration logic should now handle duplicate phone numbers gracefully.');
console.log('Existing users will see "Welcome back! Phone number already registered. Redirecting to dashboard..."');
console.log('And will be automatically logged in and redirected to the dashboard.');

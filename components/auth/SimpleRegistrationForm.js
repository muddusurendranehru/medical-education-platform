'use client';

import { useState } from 'react';
import { FaStethoscope, FaUserMd, FaHeartbeat, FaUser, FaGraduationCap, FaPhone, FaIdCard } from 'react-icons/fa';
import { supabase } from '../../lib/supabase';

const SimpleRegistrationForm = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    role: '',
    institution: '',
    specialty: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [isCheckingProfile, setIsCheckingProfile] = useState(false);

  // Format phone number for intelligent Indian mobile format
  const formatPhoneNumber = (value) => {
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
  };

  // Form validation
  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }

    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = 'Phone number is required';
    } else {
      // Remove spaces and check for both formats
      const phoneWithoutSpaces = formData.phoneNumber.replace(/\s/g, '');
      // Accept either 10 digits (9876543210) or +91 followed by 10 digits (+919876543210)
      if (!/^(\+91\d{10}|\d{10})$/.test(phoneWithoutSpaces)) {
        newErrors.phoneNumber = 'Please enter a valid phone number (10 digits or +91 followed by 10 digits)';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Special handling for phone number formatting
    if (name === 'phoneNumber') {
      const formattedValue = formatPhoneNumber(value);
      setFormData(prev => ({ ...prev, [name]: formattedValue }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    // Clear submit error when user makes changes
    if (submitError) {
      setSubmitError('');
    }
  };

  // Insert profile to Supabase
  const insertProfile = async (profileData) => {
    try {
      const { data, error } = await supabase
        .from('medical_profiles')
        .insert([profileData])
        .select()
        .single();

      if (error) {
        console.error('Supabase insert error:', error);
        throw new Error(error.message);
      }

      return { success: true, data };
    } catch (error) {
      console.error('Profile insertion error:', error);
      throw error;
    }
  };

  // Check if profile already exists by phone number
  const checkExistingProfile = async (phoneNumber) => {
    try {
      const { data, error } = await supabase
        .from('medical_profiles')
        .select('*')
        .eq('phone', phoneNumber.replace(/\s/g, ''))
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 is "not found" error
        console.error('Supabase query error:', error);
        throw new Error(error.message);
      }

      return { exists: !!data, profile: data };
    } catch (error) {
      console.error('Profile check error:', error);
      throw error;
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);
    setIsCheckingProfile(true);
    setSubmitError('');

    try {
      const phoneNumber = formData.phoneNumber.replace(/\s/g, ''); // Remove spaces for database operations

      // First, check if profile already exists
      const { exists, profile } = await checkExistingProfile(phoneNumber);

      if (exists) {
        // Phone number already registered - treat as automatic login
        const userData = {
          id: profile.id,
          fullName: profile.full_name,
          phoneNumber: profile.phone,
          role: profile.role || 'Student',
          institution: profile.institution || 'Not specified',
          specialty: profile.specialty || 'Not specified',
          registeredAt: profile.created_at,
        };

        // Store user data in localStorage for immediate access
        localStorage.setItem('medicalUser', JSON.stringify(userData));

        // Show "already registered" message
        setSubmitError('Welcome back! Phone number already registered. Redirecting to dashboard...');

        // Redirect to dashboard after a short delay
        setTimeout(() => {
          window.location.href = '/dashboard';
        }, 2000);

        return;
      }

      // Prepare profile data for Supabase (new registration)
      const profileData = {
        full_name: formData.fullName,
        phone: phoneNumber, // Use cleaned phone number
        role: formData.role || 'Student',
        institution: formData.institution || null,
        specialty: formData.specialty || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      // Insert profile to Supabase
      const result = await insertProfile(profileData);

      if (result.success) {
        // Store user data in localStorage for immediate access
        const userData = {
          id: result.data.id,
          fullName: formData.fullName,
          phoneNumber: formData.phoneNumber,
          role: formData.role || 'Student',
          institution: formData.institution || 'Not specified',
          specialty: formData.specialty || 'Not specified',
          registeredAt: new Date().toISOString(),
        };

        localStorage.setItem('medicalUser', JSON.stringify(userData));

        // Show success state
        setIsRegistered(true);

        // Redirect to dashboard after a short delay
        setTimeout(() => {
          window.location.href = '/dashboard';
        }, 2000);
      }

    } catch (error) {
      console.error('Registration error:', error);
      setSubmitError(error.message || 'Failed to create profile. Please try again.');
    } finally {
      setIsSubmitting(false);
      setIsCheckingProfile(false);
    }
  };

  if (isRegistered) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-emerald-100 to-emerald-200 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md text-center">
          <div className="bg-emerald-100 rounded-full p-4 w-20 h-20 mx-auto mb-6 flex items-center justify-center">
            <FaStethoscope className="text-emerald-600 text-3xl" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Welcome to the Platform!</h2>
          <p className="text-gray-600 mb-6">
            Thank you for registering, {formData.fullName}! You now have immediate access to our medical education platform.
          </p>
          <p className="text-emerald-700 font-medium mb-6">
            → Immediately access all lectures!
          </p>
          <div className="bg-emerald-50 rounded-lg p-4 mb-6">
            <p className="text-emerald-700 text-sm">
              Redirecting you to the dashboard in a moment...
            </p>
          </div>
          <button
            onClick={() => window.location.href = '/dashboard'}
            className="w-full bg-emerald-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-emerald-700 transition-colors"
          >
            Go to Dashboard Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-emerald-100 to-emerald-200 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="bg-emerald-100 rounded-full p-3">
              <FaStethoscope className="text-emerald-600 text-3xl" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Quick Registration
          </h2>
          <p className="text-gray-600 text-sm">
            Get immediate access to our medical education platform
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name - Required */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <FaUser className="inline mr-2 text-emerald-600" />
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleInputChange}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors ${
                errors.fullName ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Dr. Sarah Johnson"
            />
            {errors.fullName && (
              <p className="text-red-500 text-xs mt-1">{errors.fullName}</p>
            )}
          </div>

          {/* Phone Number - Required */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <FaPhone className="inline mr-2 text-emerald-600" />
              Phone Number <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleInputChange}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors ${
                errors.phoneNumber ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="98765 43210 or +91 98765 43210"
            />
            {errors.phoneNumber && (
              <p className="text-red-500 text-xs mt-1">{errors.phoneNumber}</p>
            )}
            <p className="text-gray-500 text-xs mt-1">
              Smart formatting: Type 10 digits for Indian mobile or +91 for international format
            </p>
            <p className="text-gray-400 text-xs mt-1">
              Examples: 98765 43210 (auto-formatted) or +91 98765 43210
            </p>
          </div>

          {/* Role - Optional */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <FaIdCard className="inline mr-2 text-emerald-600" />
              Role (Optional)
            </label>
            <select
              name="role"
              value={formData.role}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
            >
              <option value="">Select your role</option>
              <option value="Student">Student</option>
              <option value="Doctor">Doctor</option>
              <option value="Nurse">Nurse</option>
              <option value="Resident">Resident</option>
            </select>
          </div>

          {/* Institution - Optional */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <FaGraduationCap className="inline mr-2 text-emerald-600" />
              Institution (Optional)
            </label>
            <input
              type="text"
              name="institution"
              value={formData.institution}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
              placeholder="Hospital, University, or Clinic"
            />
          </div>

          {/* Specialty - Optional */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <FaHeartbeat className="inline mr-2 text-emerald-600" />
              Medical Specialty (Optional)
            </label>
            <select
              name="specialty"
              value={formData.specialty}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
            >
              <option value="">Select your specialty</option>
              <option value="Cardiology">Cardiology</option>
              <option value="Neurology">Neurology</option>
              <option value="Surgery">Surgery</option>
              <option value="Emergency Medicine">Emergency Medicine</option>
              <option value="Pediatrics">Pediatrics</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Submit Error */}
          {submitError && (
            <div className={`rounded-lg p-3 ${
              submitError.includes('Welcome back') || submitError.includes('already registered')
                ? 'bg-blue-50 border border-blue-200' 
                : 'bg-red-50 border border-red-200'
            }`}>
              <p className={`text-sm ${
                submitError.includes('Welcome back') || submitError.includes('already registered')
                  ? 'text-blue-600' 
                  : 'text-red-600'
              }`}>
                {submitError}
              </p>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting || isCheckingProfile}
            className="w-full bg-emerald-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-emerald-700 focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Creating Profile...
              </div>
            ) : isCheckingProfile ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Checking Profile...
              </div>
            ) : (
              'Start Learning'
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-gray-600 text-sm">
            By registering, you agree to our terms of service and privacy policy
          </p>
        </div>

        {/* Features */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <h3 className="text-sm font-medium text-gray-700 mb-3 text-center">What You'll Get Access To:</h3>
          <div className="grid grid-cols-2 gap-3 text-xs text-gray-600">
            <div className="flex items-center">
              <FaStethoscope className="text-emerald-500 mr-2" />
              Clinical Cases
            </div>
            <div className="flex items-center">
              <FaHeartbeat className="text-emerald-500 mr-2" />
              Patient Scenarios
            </div>
            <div className="flex items-center">
              <FaUserMd className="text-emerald-500 mr-2" />
              Expert Lectures
            </div>
            <div className="flex items-center">
              <FaGraduationCap className="text-emerald-500 mr-2" />
              Learning Resources
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimpleRegistrationForm;

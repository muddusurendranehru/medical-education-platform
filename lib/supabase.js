import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables')
  console.error('URL:', supabaseUrl)
  console.error('Key:', supabaseAnonKey ? 'Present' : 'Missing')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
})

// Simple function to save user profile without authentication complexity
export const saveUserProfile = async (profileData) => {
  try {
    const { data, error } = await supabase
      .from('medical_profiles')
      .insert([profileData])
      .select()
      .single()

    if (error) {
      console.error('Supabase insert error:', error)
      throw new Error(error.message)
    }

    return { success: true, data }
  } catch (error) {
    console.error('Profile insertion error:', error)
    throw error
  }
}

// The AuthProvider handles all the authentication logic directly with supabase.auth
// So we don't need wrapper functions here - just export the supabase client

// This function is needed by AuthProvider
export const subscribeToAuthChanges = (callback) => {
  return supabase.auth.onAuthStateChange(callback)
}

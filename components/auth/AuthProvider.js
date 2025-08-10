'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

const AuthContext = createContext({})

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState(null)

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setUser(session?.user ?? null)
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const signIn = async (email, password) => {
    try {
      setAuthError(null)
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        setAuthError(error.message)
        return { success: false, error: error.message }
      }
      return { success: true, data }
    } catch (error) {
      const errorMessage = error.message || 'An unexpected error occurred'
      setAuthError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }

  const signUp = async (email, password, userMetadata = {}) => {
    try {
      setAuthError(null)
      const { data, error } = await supabase.auth.signUp({ 
        email, 
        password,
        options: {
          data: {
            app_name: 'Bedside Clinical Lectures',
            user_type: 'medical_professional',
            ...userMetadata,
          },
        },
      })
      if (error) {
        setAuthError(error.message)
        return { success: false, error: error.message }
      }
      return { success: true, data }
    } catch (error) {
      const errorMessage = error.message || 'An unexpected error occurred'
      setAuthError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }

  const signOut = async () => {
    try {
      setAuthError(null)
      const { error } = await supabase.auth.signOut()
      if (error) {
        setAuthError(error.message)
        return { success: false, error: error.message }
      }
      return { success: true }
    } catch (error) {
      const errorMessage = error.message || 'An unexpected error occurred'
      setAuthError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }

  const clearError = () => {
    setAuthError(null)
  }

  const value = {
    user,
    loading,
    authError,
    isAuthenticated: !!user,
    isMedicalProfessional: user?.user_metadata?.user_type === 'medical_professional',
    signIn,
    signUp,
    signOut,
    clearError,
    getUserSpecialty: () => user?.user_metadata?.specialty || 'General Medicine',
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

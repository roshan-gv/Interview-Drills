import { createContext, useContext, useState, useEffect } from 'react'
import { authAPI } from '../utils/api'

const AuthContext = createContext()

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
  const [error, setError] = useState(null)

  // Check authentication status on mount
  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await authAPI.checkAuth()
      setUser(response.data.user)
    } catch (error) {
      console.error('Auth check failed:', error)
      setUser(null)
      setError(error.response?.data?.error || 'Authentication failed')
    } finally {
      setLoading(false)
    }
  }

  const login = () => {
    // Redirect to Google OAuth
    window.location.href = authAPI.getGoogleAuthUrl()
  }

  const logout = async () => {
    try {
      await authAPI.logout()
      setUser(null)
      setError(null)
      // Redirect to landing page
      window.location.href = '/'
    } catch (error) {
      console.error('Logout failed:', error)
      // Still clear user state even if logout request fails
      setUser(null)
      setError(null)
      window.location.href = '/'
    }
  }

  const value = {
    user,
    loading,
    error,
    login,
    logout,
    checkAuth,
    isAuthenticated: !!user,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

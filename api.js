import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000'

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Important for cookies
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// API endpoints
export const authAPI = {
  // Check authentication status
  checkAuth: () => api.get('/auth/me'),
  
  // Logout
  logout: () => api.post('/auth/logout'),
  
  // Google OAuth URL
  getGoogleAuthUrl: () => `${API_BASE_URL}/auth/google`,
}

export const userAPI = {
  // Get current user profile
  getProfile: () => api.get('/api/me'),
  
  // Update user profile
  updateProfile: (data) => api.put('/api/me', data),
}

export const drillsAPI = {
  // Get all drills
  getDrills: (params = {}) => api.get('/api/drills', { params }),
  
  // Get drill by ID
  getDrill: (id) => api.get(`/api/drills/${id}`),
  
  // Get drill questions (for scoring)
  getDrillQuestions: (id) => api.get(`/api/drills/${id}/questions`),
}

export const attemptsAPI = {
  // Submit attempt
  submitAttempt: (data) => api.post('/api/attempts', data),
  
  // Get user attempts
  getAttempts: (params = {}) => api.get('/api/attempts', { params }),
  
  // Get attempt by ID
  getAttempt: (id) => api.get(`/api/attempts/${id}`),
  
  // Get attempt statistics
  getStats: () => api.get('/api/attempts/stats/summary'),
}

export const healthAPI = {
  // Health check
  check: () => api.get('/api/health'),
}

export default api

import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export const getErrorMessage = (err) => {
  const d = err.response?.data?.detail
  if (Array.isArray(d)) return d.map((e) => e.msg || e.loc?.join('.')).join(', ')
  return typeof d === 'string' ? d : err.message || 'Request failed'
}

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle 401 - clear token and redirect
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth
export const register = (data) => api.post('/auth/register', data)
export const login = (data) => api.post('/auth/login', data)

// Predict
export const predict = (file) => {
  const formData = new FormData()
  formData.append('file', file)
  return api.post('/predict', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

// User
export const getUserHistory = (limit = 50) =>
  api.get('/user/history', { params: { limit } })
export const getUserStats = () => api.get('/user/stats')

// Admin
export const getAdminUsers = () => api.get('/admin/users')
export const getAdminAnalytics = () => api.get('/admin/analytics')
export const deleteAdminUser = (id) => api.delete(`/admin/user/${id}`)

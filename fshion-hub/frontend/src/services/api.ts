import axios, { AxiosError } from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('fshion_access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor to handle token refresh.
// A dedicated axios instance is used for refresh so the interceptor does not
// recurse when the refresh request itself returns 401.
const refreshClient = axios.create({ baseURL: API_URL })

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as any

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.url?.includes('/auth/refresh/') ||
      originalRequest.url?.includes('/auth/login/')
    ) {
      return Promise.reject(error)
    }

    originalRequest._retry = true
    const refreshToken = localStorage.getItem('fshion_refresh_token')

    if (!refreshToken) {
      localStorage.removeItem('fshion_access_token')
      return Promise.reject(error)
    }

    try {
      const { data } = await refreshClient.post('/auth/refresh/', {
        refresh: refreshToken,
      })
      const newAccess = data.access as string
      localStorage.setItem('fshion_access_token', newAccess)
      originalRequest.headers.Authorization = `Bearer ${newAccess}`
      return api(originalRequest)
    } catch {
      localStorage.removeItem('fshion_access_token')
      localStorage.removeItem('fshion_refresh_token')
      if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
        window.location.assign('/login')
      }
      return Promise.reject(error)
    }
  }
)

export default api

export { API_URL }

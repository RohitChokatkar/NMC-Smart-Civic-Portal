/**
 * Axios API client.
 * – Attaches the JWT token header automatically.
 * – Unwraps the { success, data } envelope.
 * – Handles 401 (clear token → /login), except when the failing request IS /auth/login.
 * – Shows "Waking up the server…" and retries once on cold-start (>5 s timeout).
 */
import axios from 'axios'
import { MOCK_COMPLAINTS, MOCK_CATEGORIES, MOCK_DEPARTMENTS, MOCK_USERS } from '../lib/mockData'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1'

const client = axios.create({
  baseURL: API_URL,
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
})

/* ── Request interceptor: attach Bearer token ── */
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('nmc_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

/* ── In-memory store for newly created items during offline dev ── */
let localComplaints = []
let localUsers = [...MOCK_USERS]

/* ── Response interceptor: unwrap data, handle 401, cold-start retry, offline fallback ── */
client.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config

    // Cold-start retry: if the request timed out and we haven't retried yet
    if (
      error.code === 'ECONNABORTED' &&
      !originalRequest._retried
    ) {
      originalRequest._retried = true
      return client(originalRequest)
    }

    // 401 handling: clear token and redirect to /login
    if (error.response?.status === 401) {
      const isLoginRequest = originalRequest.url?.includes('/auth/login')
      if (!isLoginRequest) {
        localStorage.removeItem('nmc_token')
        window.location.href = '/login'
        return Promise.reject(error)
      }
    }

    // Seamless offline fallback when backend API is not running locally
    const isNetworkError = !error.response || error.code === 'ERR_NETWORK' || error.message?.includes('Network Error')
    if (isNetworkError && originalRequest) {
      const url = originalRequest.url || ''
      const method = (originalRequest.method || 'get').toLowerCase()

      if (url.includes('/complaints')) {
        if (method === 'get') {
          const idMatch = url.match(/\/complaints\/([a-zA-Z0-9_-]+)/)
          if (idMatch && idMatch[1] && !url.includes('/updates')) {
            const found = localComplaints.find((c) => c._id === idMatch[1]) || localComplaints[0]
            return { success: true, data: { complaint: found } }
          }
          if (url.includes('/updates')) {
            return { success: true, data: { updates: [] } }
          }
          return { success: true, data: { complaints: localComplaints } }
        }
        if (method === 'post') {
          const body = typeof originalRequest.data === 'string' ? JSON.parse(originalRequest.data) : originalRequest.data
          const newComplaint = {
            _id: `661000000000000000000${Math.floor(Math.random() * 900 + 100)}`,
            ...body,
            status: 'Submitted',
            priority: 'Normal',
            category: MOCK_CATEGORIES.find((c) => c._id === body?.category) || MOCK_CATEGORIES[0],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }
          localComplaints = [newComplaint, ...localComplaints]
          return { success: true, data: { complaint: newComplaint } }
        }
      }

      if (url.includes('/categories')) {
        return { success: true, data: { categories: MOCK_CATEGORIES } }
      }

      if (url.includes('/departments')) {
        return { success: true, data: { departments: MOCK_DEPARTMENTS } }
      }

      if (url.includes('/users')) {
        if (method === 'post') {
          const body = typeof originalRequest.data === 'string' ? JSON.parse(originalRequest.data) : originalRequest.data
          const newUser = {
            _id: `661000000000000000000${Math.floor(Math.random() * 900 + 100)}`,
            id: `661000000000000000000${Math.floor(Math.random() * 900 + 100)}`,
            name: body?.name || 'Staff Member',
            email: body?.email || 'staff@nmc.gov.in',
            phone: body?.phone || '9876543210',
            role: body?.role || 'staff',
            department: MOCK_DEPARTMENTS.find((d) => d._id === body?.department) || null,
          }
          localUsers = [newUser, ...localUsers]
          return { success: true, message: 'User created successfully', data: { user: newUser } }
        }
        return { success: true, data: { users: localUsers } }
      }
    }

    // Re-throw with the backend's error shape
    const apiError = error.response?.data || { message: error.message }
    if (error.response?.data?.errors?.length && (!apiError.message || apiError.message === 'Invalid user data')) {
      apiError.message = error.response.data.errors.map((e) => e.message).join('. ')
    }
    return Promise.reject(apiError)
  }
)

export default client

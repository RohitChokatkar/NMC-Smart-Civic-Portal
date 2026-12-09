/**
 * Axios API client for React Native & Expo Mobile App.
 * Connects directly to the shared backend API running on port 5000.
 * Allows complaints and accounts created on mobile to sync seamlessly with the web portal.
 */
import axios from 'axios'
import { Platform } from 'react-native'
import * as SecureStore from 'expo-secure-store'

const TOKEN_KEY = 'nmc_token'
const USER_KEY = 'nmc_current_user'

// Determine the best API host:
// 1. EXPO_PUBLIC_API_URL when configured (for deployed API or custom LAN IP)
// 2. Web preview fallback: http://localhost:5000/api/v1
// 3. Mobile LAN fallback: http://10.205.28.28:5000/api/v1
const getApiBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL
  }
  if (Platform.OS === 'web') {
    return 'http://localhost:5000/api/v1'
  }
  return 'http://10.205.28.28:5000/api/v1'
}

const client = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

let memoryStorage = {}

/** Get saved token */
export async function getToken() {
  try {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(TOKEN_KEY)
    }
    return await SecureStore.getItemAsync(TOKEN_KEY)
  } catch {
    return memoryStorage[TOKEN_KEY] || null
  }
}

/** Save token */
export async function saveToken(token) {
  try {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(TOKEN_KEY, token)
      return
    }
    await SecureStore.setItemAsync(TOKEN_KEY, token)
  } catch {
    memoryStorage[TOKEN_KEY] = token
  }
}

/** Remove token */
export async function removeToken() {
  try {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(TOKEN_KEY)
      window.localStorage.removeItem(USER_KEY)
      return
    }
    await SecureStore.deleteItemAsync(TOKEN_KEY)
    await SecureStore.deleteItemAsync(USER_KEY)
  } catch {
    delete memoryStorage[TOKEN_KEY]
    delete memoryStorage[USER_KEY]
  }
}

/** Save cached user */
export async function saveCachedUser(user) {
  const json = JSON.stringify(user)
  try {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(USER_KEY, json)
      return
    }
    await SecureStore.setItemAsync(USER_KEY, json)
  } catch {
    memoryStorage[USER_KEY] = json
  }
}

/** Get cached user */
export async function getCachedUser() {
  try {
    let str
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      str = window.localStorage.getItem(USER_KEY)
    } else {
      str = await SecureStore.getItemAsync(USER_KEY)
    }
    return str ? JSON.parse(str) : null
  } catch {
    const mem = memoryStorage[USER_KEY]
    return mem ? JSON.parse(mem) : null
  }
}

/* ── Request interceptor: attach Bearer token ── */
client.interceptors.request.use(async (config) => {
  const token = await getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

/* ── Response interceptor: unwrap data & handle errors ── */
client.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config

    // 401 handling — clear token if session expired
    if (error.response?.status === 401) {
      const isLoginRequest = originalRequest?.url?.includes('/auth/login')
      if (!isLoginRequest) {
        await removeToken()
      }
      return Promise.reject(error.response?.data || { message: 'Invalid credentials or unauthorized' })
    }

    // Backend error messages format
    if (error.response?.data) {
      return Promise.reject(error.response.data)
    }

    // Network error explanation
    if (error.code === 'ERR_NETWORK' || error.message?.includes('Network Error')) {
      return Promise.reject({
        message:
          'Cannot connect to NMC API server. Please check your internet connection or verify EXPO_PUBLIC_API_URL.',
      })
    }

    const apiError = error.response?.data || { message: error.message || 'Something went wrong' }
    return Promise.reject(apiError)
  }
)

export default client

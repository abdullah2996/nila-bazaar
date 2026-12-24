import axios from 'axios'

// 1) API_URL set when the Docker container starts, 2) VITE_API_URL from .env, 3) local backend
export const API_URL =
  window.__APP_CONFIG__?.API_URL || import.meta.env.VITE_API_URL || 'http://localhost:3000'

// the access + refresh tokens are kept in the browser so a refresh of the page keeps you logged in
const KEY = 'nb_tokens'
export const tokenStore = {
  get() {
    try {
      return JSON.parse(localStorage.getItem(KEY))
    } catch {
      return null
    }
  },
  set(tokens) {
    localStorage.setItem(KEY, JSON.stringify(tokens))
  },
  clear() {
    localStorage.removeItem(KEY)
  },
}

export const api = axios.create({ baseURL: API_URL })

// 1) send the access token with every request
api.interceptors.request.use((config) => {
  const tokens = tokenStore.get()
  if (tokens?.accessToken) {
    config.headers.Authorization = `Bearer ${tokens.accessToken}`
  }
  return config
})

// 2) if the access token has expired (401), get a new one with the refresh token and retry once
let refreshing = null
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    const tokens = tokenStore.get()
    const isAuthCall = /\/auth\/(login|signup|refresh)/.test(original?.url ?? '')

    if (error.response?.status === 401 && tokens?.refreshToken && !original._retry && !isAuthCall) {
      original._retry = true
      try {
        refreshing =
          refreshing ||
          axios
            .post(`${API_URL}/auth/refresh`, { refreshToken: tokens.refreshToken })
            .then((res) => res.data.data)
            .finally(() => { refreshing = null })
        const fresh = await refreshing
        tokenStore.set(fresh)
        original.headers.Authorization = `Bearer ${fresh.accessToken}`
        return api(original)
      } catch {
        tokenStore.clear()
        window.dispatchEvent(new Event('nb:logout')) // AuthContext listens and logs the user out
      }
    }
    return Promise.reject(error)
  },
)

// turns any error into a short text that can be shown to the user
export function errorMessage(error) {
  const message = error?.response?.data?.message
  if (Array.isArray(message)) return message.join('. ')
  if (message) return message
  if (error?.code === 'ERR_NETWORK') return 'Cannot reach the server. Is the backend running on ' + API_URL + '?'
  return error?.message || 'Something went wrong'
}

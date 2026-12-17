import axios from 'axios'
import { clearLogin, readLogin } from '@/utils/storage'

/**
 * Calls the API and returns its `data` field. Throws an Error carrying the server's message,
 * so callers can show it as is. A 401 on an authenticated call signs the user out.
 */
export async function requestBackServer({ method = 'get', url, data, params, authRequired = true }) {
  const headers = { 'Content-Type': 'application/json' }
  const jwt = readLogin()?.jwt
  if (authRequired && jwt) headers.Authorization = `Bearer ${jwt}`

  try {
    const response = await axios({ method, url, data, params, headers })
    return response.data?.data
  } catch (error) {
    if (authRequired && error.response?.status === 401 && typeof window !== 'undefined') {
      clearLogin()
      window.location.href = '/login'
    }
    throw new Error(error.response?.data?.message || 'Unable to reach the server. Please try again.')
  }
}

const KEY = 'loginResponse'

export const saveLogin = (loginResponse) => localStorage.setItem(KEY, JSON.stringify(loginResponse))

export const readLogin = () => {
  if (typeof window === 'undefined') return null
  try {
    return JSON.parse(localStorage.getItem(KEY))
  } catch {
    return null
  }
}

export const clearLogin = () => localStorage.removeItem(KEY)

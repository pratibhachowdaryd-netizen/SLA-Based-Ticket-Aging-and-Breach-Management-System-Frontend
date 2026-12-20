const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/$/, '')

export function getToken() { return localStorage.getItem('sla_token') }
export function setSession(data) {
  localStorage.setItem('sla_token', data.token)
  localStorage.setItem('sla_user', JSON.stringify({
    userId: data.userId, name: data.name, email: data.email, role: data.role
  }))
}
export function getUser() {
  try { return JSON.parse(localStorage.getItem('sla_user') || 'null') }
  catch { return null }
}
export function clearSession() {
  localStorage.removeItem('sla_token')
  localStorage.removeItem('sla_user')
}
export async function api(path, options = {}) {
  const token = getToken()
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  if (token) headers.Authorization = `Bearer ${token}`
  let response
  try {
    response = await fetch(`${BASE_URL}${path}`, { ...options, headers })
  } catch {
    throw new Error(`Cannot connect to backend at ${BASE_URL}. Check that the backend is running and VITE_API_BASE_URL is correct.`)
  }
  const raw = await response.text()
  let data = null
  try { data = raw ? JSON.parse(raw) : null } catch { data = raw }
  if (!response.ok) {
    const message = data?.message || data?.error || (typeof data === 'string' ? data : null) || `Request failed (${response.status})`
    throw new Error(message)
  }
  return data
}
export const authApi = {
  login: body => api('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: body => api('/api/auth/register', { method: 'POST', body: JSON.stringify(body) })
}
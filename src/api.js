const API_URL = import.meta.env.VITE_API_BASE_URL || '/api'

export async function api(path, options = {}) {
  const token = localStorage.getItem('altix_admin_token')
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })
  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    throw new Error(body.message || 'The request could not be completed.')
  }
  if (response.status === 204) return null
  return response.json()
}

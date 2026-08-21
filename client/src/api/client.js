const BASE_URL = import.meta.env.VITE_API_URL || '/api'

// Mirrors the { error, message } shape sent by the server's errorHandler,
// so callers can show the real backend message instead of a generic one.
export class RequestError extends Error {
  constructor(status, payload) {
    super(payload?.message || `Request failed with status ${status}`)
    this.status = status
    this.name = payload?.error || 'RequestError'
  }
}

async function request(path, options = {}) {
  let res
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json', ...options.headers },
      ...options,
    })
  } catch (networkErr) {
    throw new RequestError(0, {
      error: 'Network error',
      message: "Couldn't reach the server. Is the API running?",
    })
  }

  if (res.status === 204) return null

  const isJson = res.headers.get('content-type')?.includes('application/json')
  const payload = isJson ? await res.json().catch(() => null) : null

  if (!res.ok) {
    throw new RequestError(res.status, payload)
  }

  return payload
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) }),
  patch: (path, body) => request(path, { method: 'PATCH', body: JSON.stringify(body) }),
  del: (path) => request(path, { method: 'DELETE' }),
}

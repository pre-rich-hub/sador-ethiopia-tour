import type { ApiEnvelope, ApiErrorDetail } from './types'

export class ApiError extends Error {
  status: number
  fieldErrors: ApiErrorDetail[]

  constructor(message: string, status: number, fieldErrors: ApiErrorDetail[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

type QueryValue = string | number | boolean | null | undefined

let redirecting = false

async function clearSessionAndRedirect() {
  try {
    await fetch('/api/v1/auth/logout', { method: 'POST', credentials: 'same-origin' })
  } catch {
    // The query flag lets /admin/login render even if the cookie remains.
  }
  window.location.assign('/admin/login?session=expired')
}

export type ApiFetchOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: Record<string, unknown> | FormData
  query?: Record<string, QueryValue>
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { method = 'GET', body, query } = options
  const url = new URL(`/api/v1${path}`, window.location.origin)
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) url.searchParams.set(key, String(value))
    })
  }

  const isForm = typeof FormData !== 'undefined' && body instanceof FormData
  const response = await fetch(url, {
    method,
    credentials: 'same-origin',
    headers: isForm || body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: isForm ? body : body === undefined ? undefined : JSON.stringify(body),
  })

  let envelope: ApiEnvelope<T> | null = null
  try {
    envelope = (await response.json()) as ApiEnvelope<T>
  } catch {
    envelope = null
  }

  if (!response.ok || !envelope?.success) {
    const message = envelope?.message || `Request failed (${response.status})`
    const fieldErrors = envelope?.errors ?? []
    if (
      response.status === 401 &&
      !redirecting &&
      path !== '/auth/login' &&
      path !== '/auth/logout' &&
      window.location.pathname !== '/admin/login'
    ) {
      redirecting = true
      await clearSessionAndRedirect()
    }
    throw new ApiError(message, response.status, fieldErrors)
  }

  return envelope.data as T
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong'
}

export function fieldError(error: unknown, name: string): string | undefined {
  if (!(error instanceof ApiError)) return undefined
  return error.fieldErrors.find((item) => item.path?.split('.').at(-1) === name)?.message
}

import type { FetchBaseQueryError } from '@reduxjs/toolkit/query'

export function getErrorMessage(error: unknown, fallback = 'Something went wrong.') {
  if (!error || typeof error !== 'object') {
    return fallback
  }

  const fetchError = error as FetchBaseQueryError & {
    data?: Record<string, unknown> | { detail?: string; error?: string }
  }
  if (fetchError.data) {
    if ('detail' in fetchError.data && typeof fetchError.data.detail === 'string') {
      return fetchError.data.detail
    }
    if ('error' in fetchError.data && typeof fetchError.data.error === 'string') {
      return fetchError.data.error
    }

    const firstFieldError = Object.values(fetchError.data).find((value) => {
      if (Array.isArray(value)) {
        return value.length > 0
      }
      return typeof value === 'string'
    })

    if (Array.isArray(firstFieldError) && firstFieldError[0]) {
      return String(firstFieldError[0])
    }

    if (typeof firstFieldError === 'string') {
      return firstFieldError
    }
  }

  if ('error' in fetchError && typeof fetchError.error === 'string') {
    return fetchError.error
  }

  return fallback
}

export function getFieldErrors(error: unknown) {
  if (!error || typeof error !== 'object') {
    return {}
  }

  const fetchError = error as FetchBaseQueryError & { data?: Record<string, unknown> }
  if (!fetchError.data || Array.isArray(fetchError.data)) {
    return {}
  }

  return Object.entries(fetchError.data).reduce<Record<string, string>>((acc, [key, value]) => {
    if (Array.isArray(value) && value.length > 0 && typeof value[0] === 'string') {
      acc[key] = value[0]
    } else if (typeof value === 'string') {
      acc[key] = value
    }
    return acc
  }, {})
}

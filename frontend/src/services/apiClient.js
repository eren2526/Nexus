const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1'
).replace(/\/$/, '')

export class ApiError extends Error {
  constructor(status, payload) {
    const message = payload?.message || 'The request could not be completed.'

    super(message)

    this.name = 'ApiError'
    this.status = status
    this.code = payload?.code || 'UNKNOWN_ERROR'
    this.fieldErrors = payload?.fieldErrors || {}
  }
}

export async function apiRequest(path, options = {}) {
  const token = options.token
  const requestOptions = { ...options }

  delete requestOptions.token

  let response

  try {
    response = await fetch(API_BASE_URL + path, {
      ...requestOptions,
      headers: {
        Accept: 'application/json',
        ...(requestOptions.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
        ...requestOptions.headers,
      },
    })
  } catch (error) {
    const connectionError = new Error('The backend server could not be reached.')
    connectionError.status = 0
    throw connectionError
  }

  if (response.status === 204) {
    return null
  }

  const contentType = response.headers.get('content-type') || ''
  let responseData = null

  if (contentType.includes('application/json')) {
    responseData = await response.json()
  } else {
    responseData = await response.text()
  }

  if (!response.ok) {
    throw new ApiError(response.status, responseData)
  }

  return responseData
}

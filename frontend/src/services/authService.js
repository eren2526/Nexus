import { apiRequest } from './apiClient.js'

// Register a new account using POST /auth/register.
export function register(accountDetails) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(accountDetails),
  })
}

// Log in using POST /auth/login.
export function login(credentials) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })
}

// Get the signed-in user's details using GET /auth/me.
export function getCurrentUser(token) {
  return apiRequest('/auth/me', { token })
}

// Log out using POST /auth/logout.
export function logout(token) {
  return apiRequest('/auth/logout', {
    method: 'POST',
    token,
  })
}

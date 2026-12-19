# Frontend API boundary

All future backend requests go through `apiClient.js` and feature-specific service modules. Components must not call `fetch` directly.

- Base URL: `VITE_API_BASE_URL` (defaults to `http://localhost:8080/api/v1`)
- Protected requests pass the bearer token through the `token` option.
- A 204 response resolves to `null`.
- Non-2xx responses throw `ApiError` with HTTP status, API code and field errors.
- Do not put secrets in Vite environment variables; every `VITE_*` value is public in the browser bundle.

The current app intentionally continues to use local mock state. Connect feature services after the corresponding Spring Boot endpoints exist and have been tested.

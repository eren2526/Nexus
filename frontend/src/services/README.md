# Frontend API services

All API calls must go through these service files. React components should not call fetch directly.

## Files

- apiClient.js: sends HTTP requests and handles common HTTP errors.
- authService.js: register, login, current user and logout endpoints.
- projectService.js: project CRUD endpoints.
- taskService.js: task CRUD and task status endpoints.

## API base URL

Set VITE_API_BASE_URL in frontend/.env:

VITE_API_BASE_URL=http://localhost:8080/api/v1

If it is not set, the app uses that URL by default.

## Important

- Protected requests send the bearer token.
- A 204 response means the request succeeded without a response body.
- The UI converts API enum values to readable labels.
- Projects and tasks are not stored in frontend mock arrays.
- Calendar dates are derived from real task due dates.
- Inbox and workspace preferences are still preview-only because the backend contract does not define endpoints for them.
- The backend contract must return arrays for GET /projects and GET /projects/{projectId}/tasks.
- The task response should include projectId. projectName is optional; the UI fills the project name from the project's ID.

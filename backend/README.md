# Nexus Backend — API Contract

This directory retains the Maven project descriptor and dependency declarations for the future Java 21 / Spring Boot backend. The Java implementation and runtime configuration are intentionally absent while the frontend and contract are developed.

## Stack retained in pom.xml
- Java 21
- Spring Boot 3.4.5
- Spring Web, Validation, Data JPA, Spring Security
- PostgreSQL JDBC driver
- JJWT API, implementation and Jackson integration
- Spring Boot Test and Spring Security Test

## Contract baseline
Base URL: `/api/v1`. JSON requests and responses. All protected routes require `Authorization: Bearer <token>`. IDs for projects and tasks are UUID strings. The server derives the acting user from the authenticated principal; clients must never choose an owner ID.

### Authentication
| Method | Route | Access |
|---|---|---|
| POST | /auth/register | Public |
| POST | /auth/login | Public |
| GET | /auth/me | Authenticated |
| POST | /auth/logout | Authenticated |

Register: `{ "name": "Mani", "email": "mani@example.com", "password": "..." }`

Login: `{ "email": "mani@example.com", "password": "..." }`

Auth response: `{ "token": "...", "tokenType": "Bearer", "user": { "id": 1, "name": "Mani", "email": "mani@example.com" } }`

Passwords must be hashed with BCrypt (or an appropriately configured password encoder). Never return password hashes. Email must be normalized and unique. Login errors must not reveal whether an email exists. Logout semantics must be explicitly implemented; deleting a client token alone does not revoke a stateless JWT.

### Projects
| Method | Route | Description |
|---|---|---|
| GET | /projects | List projects owned by current user |
| POST | /projects | Create project |
| GET | /projects/{projectId} | Read one owned project |
| PUT | /projects/{projectId} | Replace editable project fields |
| DELETE | /projects/{projectId} | Delete owned project and defined dependents |

Create/update: `{ "name": "Website redesign", "description": "Refresh the site", "status": "ACTIVE" }`

Statuses: `ACTIVE`, `COMPLETED`, `ARCHIVED`. UI labels may differ; API enums must remain stable.

### Tasks
| Method | Route | Description |
|---|---|---|
| GET | /projects/{projectId}/tasks | List tasks in an owned project |
| POST | /projects/{projectId}/tasks | Create task in an owned project |
| GET | /tasks/{taskId} | Read task only if its project is owned by current user |
| PUT | /tasks/{taskId} | Update editable task fields |
| PATCH | /tasks/{taskId}/status | Update task status |
| DELETE | /tasks/{taskId} | Delete task only if its project is owned by current user |

Create/update: `{ "title": "Build login page", "description": "Responsive login UI", "priority": "HIGH", "dueDate": "2026-12-31" }`

Statuses: `TODO`, `IN_PROGRESS`, `DONE`. Priorities: `LOW`, `MEDIUM`, `HIGH`.

### Common response shapes
Success resource:
```json
{ "id": "uuid", "name": "Website redesign", "description": "Refresh the site", "status": "ACTIVE", "createdAt": "2026-12-19T10:00:00Z", "updatedAt": "2026-12-19T10:00:00Z" }
```
Task:
```json
{ "id": "uuid", "projectId": "uuid", "title": "Build login page", "description": "Responsive login UI", "status": "TODO", "priority": "HIGH", "dueDate": "2026-12-31", "createdAt": "2026-12-19T10:00:00Z", "updatedAt": "2026-12-19T10:00:00Z" }
```
Error:
```json
{ "timestamp": "2026-12-19T10:00:00Z", "status": 400, "code": "VALIDATION_ERROR", "message": "Request validation failed", "fieldErrors": { "name": "must not be blank" } }
```

### HTTP semantics
- 200 successful read/update; 201 created (include Location where appropriate); 204 successful delete with no body.
- 400 malformed or invalid request; 401 missing/invalid authentication; 403 authenticated but forbidden; 404 resource absent or deliberately concealed as not found; 409 duplicate email or conflicting state.
- 500 unexpected server failure. Never return stack traces, SQL, secrets, or internal exception messages.

## Non-negotiable backend rules
1. Authenticate every protected route and authorize every resource operation at the service/data boundary.
2. Scope project/task reads and writes to the current principal. Never rely on frontend route guards.
3. Validate DTOs with Bean Validation; do not bind request JSON directly to JPA entities.
4. Add database constraints for unique email, required fields, and valid relationships. Application checks alone do not prevent concurrent duplicates.
5. Use transactions for multi-step database work. Define deletion behaviour for project tasks.
6. Use BCrypt password hashing and secure JWT signing keys from environment variables. Never commit secrets.
7. Return consistent error DTOs through centralized exception handling.
8. Add pagination and deterministic sorting before project/task collections grow.
9. Add integration tests for ownership isolation, validation, duplicate registration, auth failures, CRUD and transaction rollback.
10. Use schema migrations (Flyway or Liquibase) before production; do not rely on Hibernate `ddl-auto=update` in production.

## Frontend integration
Set `VITE_API_BASE_URL=http://localhost:8080/api/v1`. The frontend must call the API through service modules, attach bearer tokens to protected requests, handle 401/403/404/409 and 5xx distinctly, and expose loading/empty/error states. Dates use ISO `YYYY-MM-DD`; timestamps use ISO-8601 UTC.

## Scope boundaries
This contract is a single-owner workspace: no teams, invitations, task assignment, comments, attachments, recurring tasks, or refresh-token rotation yet. Calendar, inbox and profile screens in the current frontend are presentation-level previews until their endpoints and persistence rules are separately specified. Do not invent backend endpoints to make a mock screen appear live.

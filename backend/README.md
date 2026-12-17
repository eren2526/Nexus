# Nexus Backend

Java 21 + Spring Boot REST API for the Nexus project management application.

## Stack
- Java 21, Spring Boot 3.4.5, Maven
- Spring Web, Spring Security, Spring Data JPA / Hibernate
- PostgreSQL
- JWT authentication (JJWT) and BCrypt password hashing

## Run locally

Requirements: JDK 21, Maven 3.9+, PostgreSQL.

1. Create a PostgreSQL database named `nexus`.
2. Set environment variables before starting the application:
   - `DB_URL=jdbc:postgresql://localhost:5432/nexus`
   - `DB_USERNAME=postgres`
   - `DB_PASSWORD=your-local-postgres-password`
   - `JWT_SECRET=<Base64-encoded random key with at least 32 bytes>`
3. Generate a JWT secret with `openssl rand -base64 32`.
4. From this directory run `mvn spring-boot:run`.
5. The API base URL is `http://localhost:8080/api/v1`.

Never commit real passwords or JWT secrets. The current Hibernate schema mode is `update` for local development; add versioned database migrations before production.

## API contract

Protected endpoints require `Authorization: Bearer <token>`. Requests and responses use JSON. Project and task IDs are UUID strings; user IDs are numeric.

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |
| GET | `/auth/me` | Authenticated |
| POST | `/auth/logout` | Authenticated |

Register body:
```json
{ "name": "Mani", "email": "mani@example.com", "password": "password123" }
```

Login body:
```json
{ "email": "mani@example.com", "password": "password123" }
```

Successful authentication response:
```json
{
  "token": "<jwt>",
  "tokenType": "Bearer",
  "user": { "id": 1, "name": "Mani", "email": "mani@example.com" }
}
```

Logout is client-side in this stateless first version: remove the token from the client. Server-side token revocation is not implemented.

### Projects

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/projects` | List the signed-in user's projects |
| POST | `/projects` | Create a project |
| GET | `/projects/{id}` | Get one project |
| PUT | `/projects/{id}` | Update a project |
| DELETE | `/projects/{id}` | Delete a project and its tasks |

Create/update body:
```json
{
  "name": "Website redesign",
  "description": "Plan and build the new site",
  "status": "ACTIVE"
}
```

Allowed project statuses: `ACTIVE`, `COMPLETED`, `ARCHIVED`.

### Tasks

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/projects/{projectId}/tasks` | List tasks in a project |
| POST | `/projects/{projectId}/tasks` | Create a task in a project |
| GET | `/tasks/{id}` | Get one task |
| PUT | `/tasks/{id}` | Update task details |
| PATCH | `/tasks/{id}/status` | Change task status |
| DELETE | `/tasks/{id}` | Delete a task |

Create/update body:
```json
{
  "title": "Build login page",
  "description": "Create a responsive login UI",
  "priority": "HIGH",
  "dueDate": "2026-12-31"
}
```

Allowed task statuses: `TODO`, `IN_PROGRESS`, `DONE`.
Allowed priorities: `LOW`, `MEDIUM`, `HIGH`; priority defaults to `MEDIUM`.

Change status body:
```json
{ "status": "IN_PROGRESS" }
```

### Error response

```json
{
  "timestamp": "2026-12-17T10:00:00Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed."
}
```

Common status codes: 400 invalid input, 401 invalid credentials or missing authentication, 404 resource missing or not owned by the current user, 409 duplicate email.

## React integration

Set the frontend environment variable:
```
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

After register/login, retain the returned token and attach it to protected requests:
```
Authorization: Bearer <token>
Content-Type: application/json
```

Dates use ISO `YYYY-MM-DD`; timestamps use ISO-8601. CORS currently allows localhost and 127.0.0.1 development origins.

All project and task operations are scoped to the authenticated owner. This first backend iteration is a single-owner project/task model. Team membership, task assignment, comments, attachments, refresh tokens, token revocation and production migrations are not included yet; these need to be aligned with the actual Nexus frontend requirements.

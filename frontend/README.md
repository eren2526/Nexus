# Nexus — Project & Task Workspace

Nexus is a responsive project and task management workspace built with React and Vite. This phase focuses on the frontend experience and a stable API boundary for a separately implemented Spring Boot backend.

## Run locally
```bash
npm install
npm run dev
```

## Current frontend
- Overview dashboard with project and task summaries
- Projects list, filters, project creation and project detail view
- Task list, status updates, priorities and task creation
- Calendar, inbox and settings screens
- Responsive desktop, tablet and mobile navigation
- Local mock data for the UI; no backend calls are made yet

## Architecture rules
- Page components own page composition; shared visual primitives stay reusable.
- API access belongs in `src/services/`, never directly inside page components.
- UI components must not assume database IDs, ownership, or authorization.
- Keep loading, empty, success and error states in data-driven screens.
- Replace mock repositories with API service functions only after the backend contract is implemented.
- Do not store passwords or trust client-side authorization.

## Backend
See [Backend API contract](../backend/README.md). The backend uses Java 21, Spring Boot and Maven. The Maven project descriptor and dependencies are intentionally retained; Java implementation/configuration files have been removed for the backend-learning phase.

## Important
The current UI uses local in-memory sample data. Refreshing the page resets changes. Login and server persistence are not implemented, and this must not be presented as a live multi-user application.

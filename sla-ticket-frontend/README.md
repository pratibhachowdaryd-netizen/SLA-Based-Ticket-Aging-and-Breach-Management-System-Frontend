# SLA-Based Ticket Aging and Breach Management — Frontend

React + Vite frontend for the FSD-48 assignment. It includes login/registration, role-based navigation for REQUESTER / AGENT / ADMIN, ticket creation and lists, ticket details, SLA configuration, breach views, reports and profile.

## Requirements
- Node.js 18.18+ (Node.js 20 LTS recommended)
- npm

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:5173.

## Demo mode
The supplied `.env` enables demo mode (`VITE_USE_DEMO_DATA=true`) so the UI can be explored without a backend. Login with an email containing `admin` to enter as ADMIN, `agent` to enter as AGENT, or any other email to enter as REQUESTER. Any password is accepted in demo mode. Demo data is in-memory and is reset on page refresh; it is not a substitute for the assignment's required database persistence.

## Connect the Spring Boot backend
Set `VITE_USE_DEMO_DATA=false` and update `VITE_API_BASE_URL` in `.env` (default `http://localhost:8080/api`). Current API contract expected by the frontend:

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/login` | Login; returns `{ token, user }` (or `{ accessToken, user }`) |
| POST | `/auth/register` | Register; returns `{ token, user }` |
| GET | `/tickets` | List tickets |
| GET | `/tickets/{id}` | Ticket details |
| POST | `/tickets` | Create ticket |
| PATCH | `/tickets/{id}` | Update ticket status |
| GET | `/sla` | List SLA rules |
| PUT | `/sla` | Save SLA rules |

Ticket fields used by the UI: `id`, `title`, `description`, `priority`, `status`, `createdAt`, `responseDueAt`, `resolutionDueAt`, `breached`, `requesterName`, `assignedAgent`. SLA rules use `priority`, `responseTimeHours`, `resolutionTimeHours`. Adapt service functions in `src/services/` if your backend uses different endpoint names or DTO fields.

## Important assignment rule
The frontend displays the breach flag returned by the backend and never intentionally clears it. The backend must calculate SLA using server time, persist SLA/breach state in the database, and enforce the critical rule: once breached, a ticket remains breached even after resolution. Do not rely on browser time or demo mode for evaluation.

## Build
```bash
npm run build
npm run preview
```

## Project structure
- `src/components/` reusable UI components
- `src/pages/` application pages
- `src/services/` API integration
- `src/context/` authentication state
- `src/hooks/` reusable hooks
- `src/utils/` constants and date helpers

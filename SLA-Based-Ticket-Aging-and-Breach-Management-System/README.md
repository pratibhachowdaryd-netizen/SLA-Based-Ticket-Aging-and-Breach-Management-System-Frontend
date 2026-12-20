# SLA-Based Ticket Aging and Breach Management System

This repository contains **your SLA-Based Ticket Aging and Breach Management System**. It is not an Incident Reporting Management System and does not include your friend's project files.

## Project architecture

```text
SLA-Based Ticket Aging and Breach Management System-SLA-Based-Ticket-Aging-and-Breach-Management-System/
├── frontend/                 # Your React + Vite web application
│   ├── public/
│   ├── src/
│   │   ├── components/       # Reusable UI components (ready for expansion)
│   │   ├── App.jsx           # Login, role dashboards, ticket and admin screens
│   │   ├── api.js            # JWT and backend API integration
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── .env.example
├── backend/                  # Original SLA project Spring Boot backend
│   ├── src/main/java/com/sla/
│   │   ├── config/
│   │   ├── controller/
│   │   ├── dto/
│   │   ├── exception/
│   │   ├── model/
│   │   ├── repository/
│   │   ├── security/
│   │   └── service/
│   ├── pom.xml
│   └── README.md
└── README.md
```

## Technology

- Frontend: HTML5, CSS3, JavaScript, React 18, Vite
- Backend: Java 21, Spring Boot 3.5.7, Maven
- Database: MongoDB
- Authentication: JWT

## Features

- REQUESTER: register/login, create tickets, view own tickets and SLA indicators.
- AGENT: login, view assigned tickets, update status and submit response messages.
- ADMIN: view all tickets, assign agents, create agents, configure SLA rules, view breach and compliance reports.
- Permanent breach indicators are displayed from the backend's persisted `breached` field. The frontend does not independently decide whether a ticket has breached.

## Frontend setup

1. Install Node.js 20 or later.
2. Open a terminal in `frontend/`.
3. Copy `.env.example` to `.env`.
4. Set `VITE_API_BASE_URL` to your backend base URL (no trailing slash).
5. Run:

```bash
npm install
npm run dev
```

For a production build:

```bash
npm run build
```

The generated static website is in `frontend/dist/`.

## Backend setup

Use the setup instructions in `backend/README.md`. Configure MongoDB, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` as environment variables before running the backend.

## API routes used by this frontend

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register requester |
| POST | `/api/auth/login` | Login |
| POST | `/api/tickets` | Create ticket |
| GET | `/api/tickets/mine` | Requester's tickets |
| GET | `/api/tickets/assigned` | Agent's assigned tickets |
| GET | `/api/tickets` | Admin's all tickets |
| PATCH | `/api/tickets/{id}/assign` | Assign ticket to agent |
| PATCH | `/api/tickets/{id}/status` | Agent status/response update |
| GET/PUT | `/api/admin/sla-rules` | Read/save SLA rules |
| GET | `/api/admin/agents` | List agents |
| POST | `/api/admin/agents` | Create agent |
| GET | `/api/admin/report` | Compliance counts |
| GET | `/api/admin/breaches` | Permanent breach list |

## Deployment

Deploy `backend/` as a Spring Boot service and `frontend/` as a Vite static site. Set `VITE_API_BASE_URL` in the frontend hosting environment to the deployed backend URL. Configure backend CORS to allow the deployed frontend origin before connecting the two deployments.

Live frontend: add after deployment.

Live backend: https://sla-based-ticket-aging-and-breach-gm2j.onrender.com (previously shared deployment; verify it is still active).

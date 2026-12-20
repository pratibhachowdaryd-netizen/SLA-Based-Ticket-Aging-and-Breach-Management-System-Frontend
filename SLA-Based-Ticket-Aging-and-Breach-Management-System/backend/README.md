# SLA-Based Ticket Aging and Breach Management System

Backend-only Spring Boot REST API. This is a separate SLA ticket-management project; it does not contain Incident Reporting Management features.

## Technology
- Java 21, Spring Boot 3.5.7, Maven
- Spring Web, Spring Security, JWT (JJWT 0.12.6)
- Spring Data MongoDB
- Bean Validation
- Springdoc OpenAPI 2.10.1 / Swagger UI

## Roles
- **REQUESTER**: self-registers, logs in, creates tickets, views own tickets.
- **AGENT**: created by an administrator, logs in, views assigned tickets, updates status and records a response.
- **ADMIN**: provisioned from environment variables; configures SLA rules, creates agents, assigns tickets, views all tickets, breach records and compliance report.

Public registration intentionally creates REQUESTER accounts only. This prevents a public user from self-assigning ADMIN or AGENT privileges.

## Project structure
```text
SLA-Based-Ticket-Aging-and-Breach-Management-System/
├── .env.example
├── .gitignore
├── pom.xml
├── README.md
└── src/
    ├── main/
    │   ├── java/com/sla/
    │   │   ├── SlaBasedTicketAgingApplication.java
    │   │   ├── config/ (SecurityConfig, OpenApiConfig)
    │   │   ├── controller/ (AuthController, TicketController, AdminController)
    │   │   ├── dto/
    │   │   ├── exception/
    │   │   ├── model/
    │   │   ├── repository/
    │   │   ├── security/
    │   │   └── service/
    │   └── resources/application.properties
    └── test/
```

## Setup
1. Install JDK 21 and Maven 3.9+.
2. Start MongoDB locally or create a MongoDB Atlas database.
3. Copy `.env.example` to `.env`.
4. Set `MONGODB_URI`, a strong random `JWT_SECRET` (at least 32 bytes), and `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
5. Run `mvn clean test` then `mvn spring-boot:run`.

The application creates an ADMIN account on startup only when `ADMIN_EMAIL` and `ADMIN_PASSWORD` are configured and that email does not already exist. Change the example admin password before use. Never commit `.env`.

## API documentation
- Swagger UI: `http://localhost:8080/swagger-ui/index.html`
- OpenAPI JSON: `http://localhost:8080/v3/api-docs`

Use the `Authorize` control in Swagger and enter `Bearer <JWT>`.

## API endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register REQUESTER |
| POST | `/api/auth/login` | Public | Login; returns JWT |
| POST | `/api/tickets` | REQUESTER | Create ticket |
| GET | `/api/tickets/mine` | REQUESTER | List own tickets |
| GET | `/api/tickets/assigned` | AGENT | List assigned tickets |
| GET | `/api/tickets` | ADMIN | List all tickets |
| GET | `/api/tickets/{id}` | Owner / assigned agent / ADMIN | Get ticket |
| PATCH | `/api/tickets/{id}/assign` | ADMIN | Assign to an agent |
| PATCH | `/api/tickets/{id}/status` | Assigned AGENT | Update status / add response |
| PUT | `/api/admin/sla-rules` | ADMIN | Create or update priority SLA |
| GET | `/api/admin/sla-rules` | ADMIN | List SLA rules |
| GET | `/api/admin/breaches` | ADMIN | List permanently breached tickets |
| GET | `/api/admin/report` | ADMIN | SLA compliance counts |
| POST | `/api/admin/agents` | ADMIN | Create AGENT account |
| GET | `/api/admin/agents` | ADMIN | List agents |

## Example request bodies

Register requester:
```json
{"name":"Asha","email":"asha@example.com","password":"StrongPass123"}
```

Create SLA rule:
```json
{"priority":"HIGH","responseTimeLimitMinutes":30,"resolutionTimeLimitMinutes":240}
```

Create ticket:
```json
{"title":"Cannot access portal","description":"Login page returns an error.","priority":"HIGH"}
```

Create agent (admin):
```json
{"name":"Support Agent","email":"agent@example.com","temporaryPassword":"AgentPass123"}
```

Assign ticket (admin):
```json
{"agentId":"MONGODB_AGENT_ID"}
```

Update ticket (assigned agent):
```json
{"status":"IN_PROGRESS","responseMessage":"I am checking the reported issue."}
```

## SLA and permanent breach rule
- SLA limits are read from MongoDB when a ticket is created and copied onto the ticket as a historical snapshot. Later rule edits do not silently change existing tickets' agreed limits.
- All timestamps use server-generated UTC `Instant` values.
- A scheduled server task scans persisted tickets every 30 seconds by default (`SLA_SCAN_INTERVAL_MS` can change this).
- Response SLA is measured from ticket creation to the first agent response / first transition to `IN_PROGRESS`.
- Resolution SLA is measured from ticket creation to resolution.
- If either deadline is exceeded, the ticket is marked `breached=true`, its first breach time and reason are saved, and the flag is never cleared by resolving the ticket.
- Breach evaluation is idempotent: once breached, the scheduler does not reset the breach flag.
- The scheduler and API use MongoDB-backed data; no in-memory ticket/SLA store is used.

## MongoDB collections
- `sla_users`
- `sla_tickets`
- `sla_rules`

## Notes
This source package is a backend implementation. It does not include a frontend. Verify build and behavior in your own environment using your configured MongoDB instance before submission.

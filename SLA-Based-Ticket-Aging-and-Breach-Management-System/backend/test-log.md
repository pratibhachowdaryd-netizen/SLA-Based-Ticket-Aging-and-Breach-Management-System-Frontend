# Test checklist

Run with `mvn clean test` after configuring Java/Maven. Also perform these integration checks against a test MongoDB database:

- [ ] Requester registration creates only REQUESTER role.
- [ ] Duplicate email is rejected.
- [ ] Login returns a JWT; invalid credentials return 401.
- [ ] Unauthenticated requests to protected endpoints are rejected.
- [ ] Requester cannot access another requester's ticket.
- [ ] Admin can configure LOW, MEDIUM and HIGH SLA rules.
- [ ] Ticket creation snapshots the selected priority's response and resolution limits.
- [ ] Admin can create an agent and assign a ticket.
- [ ] Only assigned agent can update the ticket.
- [ ] Scheduler marks response or resolution SLA breaches after deadlines.
- [ ] Once breached, a ticket remains breached after it is resolved.
- [ ] Admin breach report reflects persisted MongoDB state.

import { getTickets } from './ticketService';
export async function getReportSummary() { const tickets = await getTickets(); return { total: tickets.length, open: tickets.filter(t => t.status === 'OPEN').length, inProgress: tickets.filter(t => t.status === 'IN_PROGRESS').length, resolved: tickets.filter(t => t.status === 'RESOLVED').length, breached: tickets.filter(t => t.breached).length }; }

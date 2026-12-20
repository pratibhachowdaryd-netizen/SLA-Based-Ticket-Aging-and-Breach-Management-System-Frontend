package com.sla.dto;
public record TicketReport(long totalTickets,long openTickets,long inProgressTickets,long resolvedTickets,long breachedTickets,long withinSlaTickets) {}

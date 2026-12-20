package com.sla.service;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
@Component
public class SlaBreachScheduler {
 private final TicketService tickets;
 public SlaBreachScheduler(TicketService tickets){this.tickets=tickets;}
 @Scheduled(fixedDelayString="${app.sla.scan-interval-ms:30000}")
 public void scanForBreaches(){tickets.evaluateAll();}
}

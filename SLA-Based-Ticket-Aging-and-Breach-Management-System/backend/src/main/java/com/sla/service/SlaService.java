
package com.sla.service;

import com.sla.dto.SlaRuleRequest;
import com.sla.model.*;
import com.sla.repository.SlaRuleRepository;
import com.sla.repository.TicketRepository;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
public class SlaService {

    private final SlaRuleRepository rules;
    private final TicketRepository tickets;

    public SlaService(
            SlaRuleRepository rules,
            TicketRepository tickets) {
        this.rules = rules;
        this.tickets = tickets;
    }

    public SlaRule upsert(SlaRuleRequest r) {
        SlaRule rule = rules.findByPriority(r.priority())
                .orElseGet(SlaRule::new);

        rule.setPriority(r.priority());
        rule.setResponseTimeLimitMinutes(
                r.responseTimeLimitMinutes());
        rule.setResolutionTimeLimitMinutes(
                r.resolutionTimeLimitMinutes());
        rule.setUpdatedAt(Instant.now());

        return rules.save(rule);
    }

    public SlaRule getRequired(TicketPriority priority) {
        return rules.findByPriority(priority)
                .orElseThrow(() ->
                        new IllegalStateException(
                                "No SLA rule configured for priority " + priority));
    }

    public List<SlaRule> all() {
        return rules.findAll();
    }

    public List<Ticket> breaches() {
        return tickets.findByBreachedTrueOrderByFirstBreachAtDesc();
    }
}

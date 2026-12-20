package com.sla.dto;
import com.sla.model.TicketPriority;
import jakarta.validation.constraints.*;
public record SlaRuleRequest(@NotNull TicketPriority priority,@Min(1) long responseTimeLimitMinutes,@Min(1) long resolutionTimeLimitMinutes) {}

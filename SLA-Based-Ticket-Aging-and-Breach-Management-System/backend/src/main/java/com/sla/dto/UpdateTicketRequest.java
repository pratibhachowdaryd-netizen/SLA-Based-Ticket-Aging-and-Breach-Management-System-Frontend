package com.sla.dto;
import com.sla.model.TicketStatus;
import jakarta.validation.constraints.*;
public record UpdateTicketRequest(@NotNull TicketStatus status,@Size(max=2000) String responseMessage) {}

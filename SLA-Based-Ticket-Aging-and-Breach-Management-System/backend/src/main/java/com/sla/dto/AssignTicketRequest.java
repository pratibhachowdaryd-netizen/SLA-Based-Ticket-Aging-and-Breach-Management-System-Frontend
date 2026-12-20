package com.sla.dto;
import jakarta.validation.constraints.NotBlank;
public record AssignTicketRequest(@NotBlank String agentId) {}

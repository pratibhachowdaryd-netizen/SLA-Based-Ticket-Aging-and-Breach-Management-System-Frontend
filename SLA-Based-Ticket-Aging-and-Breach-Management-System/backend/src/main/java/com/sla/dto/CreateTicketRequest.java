package com.sla.dto;
import com.sla.model.TicketPriority;
import jakarta.validation.constraints.*;
public record CreateTicketRequest(@NotBlank @Size(max=150) String title,@NotBlank @Size(max=5000) String description,@NotNull TicketPriority priority) {}

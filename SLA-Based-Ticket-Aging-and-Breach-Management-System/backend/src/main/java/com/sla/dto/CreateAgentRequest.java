package com.sla.dto;
import jakarta.validation.constraints.*;
public record CreateAgentRequest(@NotBlank String name,@NotBlank @Email String email,@NotBlank @Size(min=8,max=100) String temporaryPassword) {}

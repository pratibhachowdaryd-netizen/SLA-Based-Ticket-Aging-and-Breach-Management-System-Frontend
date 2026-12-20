package com.sla.dto;
import jakarta.validation.constraints.*;
public record RegisterRequest(@NotBlank @Size(max=80) String name,@NotBlank @Email String email,@NotBlank @Size(min=8,max=100) String password) {}

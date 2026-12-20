package com.sla.dto;
import com.sla.model.Role;
public record AuthResponse(String token,String tokenType,String userId,String name,String email,Role role) {}

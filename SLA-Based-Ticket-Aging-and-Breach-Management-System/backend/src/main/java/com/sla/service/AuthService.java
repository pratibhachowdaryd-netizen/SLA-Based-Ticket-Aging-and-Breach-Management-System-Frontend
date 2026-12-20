package com.sla.service;
import com.sla.dto.*;
import com.sla.model.*;
import com.sla.repository.UserRepository;
import com.sla.security.JwtService;
import org.springframework.security.authentication.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
@Service
public class AuthService {
 private final UserRepository users; private final PasswordEncoder encoder; private final AuthenticationManager authManager; private final JwtService jwt;
 public AuthService(UserRepository users,PasswordEncoder encoder,AuthenticationManager authManager,JwtService jwt){this.users=users;this.encoder=encoder;this.authManager=authManager;this.jwt=jwt;}
 public AuthResponse register(RegisterRequest r){
  String email=r.email().trim().toLowerCase();
  if(users.existsByEmail(email)) throw new IllegalArgumentException("Email is already registered.");
  User u=new User();u.setName(r.name().trim());u.setEmail(email);u.setPassword(encoder.encode(r.password()));u.setRole(Role.REQUESTER);
  users.save(u);return response(u);
 }
 public AuthResponse login(LoginRequest r){
  String email=r.email().trim().toLowerCase();
  authManager.authenticate(new UsernamePasswordAuthenticationToken(email,r.password()));
  return response(users.findByEmail(email).orElseThrow());
 }
 public AuthResponse response(User u){
  var principal=org.springframework.security.core.userdetails.User.withUsername(u.getEmail()).password(u.getPassword()).roles(u.getRole().name()).build();
  return new AuthResponse(jwt.generateToken(principal),"Bearer",u.getId(),u.getName(),u.getEmail(),u.getRole());
 }
}

package com.sla.controller;
import com.sla.dto.*;
import com.sla.model.*;
import com.sla.repository.UserRepository;
import com.sla.service.*;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {
 private final SlaService slas;private final TicketService tickets;private final UserRepository users;private final PasswordEncoder encoder;
 public AdminController(SlaService slas,TicketService tickets,UserRepository users,PasswordEncoder encoder){this.slas=slas;this.tickets=tickets;this.users=users;this.encoder=encoder;}
 @PutMapping("/sla-rules") public SlaRule upsertRule(@Valid @RequestBody SlaRuleRequest r){return slas.upsert(r);}
 @GetMapping("/sla-rules") public List<SlaRule> rules(){return slas.all();}
 @GetMapping("/breaches") public List<Ticket> breaches(){return tickets.breaches();}
 @GetMapping("/report") public TicketReport report(){return tickets.report();}
 @PostMapping("/agents") public UserSummary createAgent(@Valid @RequestBody CreateAgentRequest r){
  String email=r.email().trim().toLowerCase();if(users.existsByEmail(email))throw new IllegalArgumentException("Email is already registered.");
  User u=new User();u.setName(r.name().trim());u.setEmail(email);u.setPassword(encoder.encode(r.temporaryPassword()));u.setRole(Role.AGENT);users.save(u);
  return summary(u);
 }
 @GetMapping("/agents") public List<UserSummary> agents(){return users.findByRole(Role.AGENT).stream().map(this::summary).toList();}
 private UserSummary summary(User u){return new UserSummary(u.getId(),u.getName(),u.getEmail(),u.getRole());}
 public record UserSummary(String id,String name,String email,Role role){}
}

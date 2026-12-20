package com.sla.controller;
import com.sla.dto.*;
import com.sla.model.*;
import com.sla.repository.UserRepository;
import com.sla.service.TicketService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController
@RequestMapping("/api/tickets")
public class TicketController {
 private final TicketService service;private final UserRepository users;
 public TicketController(TicketService service,UserRepository users){this.service=service;this.users=users;}
 @PostMapping @PreAuthorize("hasRole('REQUESTER')") public Ticket create(@Valid @RequestBody CreateTicketRequest r,Authentication a){return service.create(r,user(a).getId());}
 @GetMapping("/mine") @PreAuthorize("hasRole('REQUESTER')") public List<Ticket> mine(Authentication a){return service.mine(user(a).getId());}
 @GetMapping("/assigned") @PreAuthorize("hasRole('AGENT')") public List<Ticket> assigned(Authentication a){return service.assigned(user(a).getId());}
 @GetMapping @PreAuthorize("hasRole('ADMIN')") public List<Ticket> all(){return service.all();}
 @GetMapping("/{id}") public Ticket get(@PathVariable String id,Authentication a){User u=user(a);return service.getAuthorized(id,u.getId(),u.getRole());}
 @PatchMapping("/{id}/assign") @PreAuthorize("hasRole('ADMIN')") public Ticket assign(@PathVariable String id,@Valid @RequestBody AssignTicketRequest r){return service.assign(id,r.agentId());}
 @PatchMapping("/{id}/status") @PreAuthorize("hasRole('AGENT')") public Ticket update(@PathVariable String id,@Valid @RequestBody UpdateTicketRequest r,Authentication a){return service.update(id,r,user(a).getId());}
 private User user(Authentication a){return users.findByEmail(a.getName()).orElseThrow(()->new java.util.NoSuchElementException("User not found"));}
}

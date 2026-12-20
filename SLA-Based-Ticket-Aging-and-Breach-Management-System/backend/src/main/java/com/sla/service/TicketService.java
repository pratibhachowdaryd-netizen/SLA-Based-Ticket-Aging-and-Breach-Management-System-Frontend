package com.sla.service;
import com.sla.dto.*;
import com.sla.model.*;
import com.sla.repository.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import java.time.Instant;
import java.util.List;
@Service
public class TicketService {
 private final TicketRepository tickets; private final UserRepository users; private final SlaService slas;
 public TicketService(TicketRepository tickets,UserRepository users,SlaService slas){this.tickets=tickets;this.users=users;this.slas=slas;}
 public Ticket create(CreateTicketRequest r,String requesterId){
  SlaRule rule=slas.getRequired(r.priority());Ticket t=new Ticket();
  t.setTitle(r.title().trim());t.setDescription(r.description().trim());t.setPriority(r.priority());t.setRequesterId(requesterId);
  t.setResponseLimitMinutes(rule.getResponseTimeLimitMinutes());t.setResolutionLimitMinutes(rule.getResolutionTimeLimitMinutes());
  return tickets.save(t);
 }
 public List<Ticket> mine(String id){return tickets.findByRequesterIdOrderByCreatedAtDesc(id);}
 public List<Ticket> assigned(String id){return tickets.findByAssignedAgentIdOrderByCreatedAtDesc(id);}
 public List<Ticket> all(){return tickets.findAllByOrderByCreatedAtDesc();}
 public Ticket get(String id){return tickets.findById(id).orElseThrow(()->new java.util.NoSuchElementException("Ticket not found"));}
 public Ticket assign(String id,String agentId){
  User agent=users.findById(agentId).orElseThrow(()->new java.util.NoSuchElementException("Agent not found"));
  if(agent.getRole()!=Role.AGENT)throw new IllegalArgumentException("The selected user is not an AGENT.");
  Ticket t=get(id);t.setAssignedAgentId(agentId);return tickets.save(t);
 }
 public Ticket update(String id,UpdateTicketRequest r,String agentId){
  Ticket t=get(id);
  if(!agentId.equals(t.getAssignedAgentId()))throw new AccessDeniedException("Only the assigned agent can update this ticket.");
  if(t.getStatus()==TicketStatus.RESOLVED && r.status()!=TicketStatus.RESOLVED)throw new IllegalStateException("Resolved tickets cannot be reopened through this endpoint.");
  Instant now=Instant.now();
  if(t.getFirstResponseAt()==null && (r.responseMessage()!=null&&!r.responseMessage().isBlank() || r.status()==TicketStatus.IN_PROGRESS))t.setFirstResponseAt(now);
  if(r.responseMessage()!=null&&!r.responseMessage().isBlank())t.setLastResponseAt(now);
  t.setStatus(r.status());
  if(r.status()==TicketStatus.RESOLVED && t.getResolvedAt()==null)t.setResolvedAt(now);
  evaluate(t,now);
  return tickets.save(t);
 }
 public void evaluateAll(){
  Instant now=Instant.now();
  for(Ticket t:tickets.findAll()){boolean changed=evaluate(t,now);if(changed)tickets.save(t);}
 }
 private boolean evaluate(Ticket t,Instant now){
  boolean changed=false;
  if(!t.isBreached()){
   if(t.getFirstResponseAt()==null && now.isAfter(t.getCreatedAt().plusSeconds(t.getResponseLimitMinutes()*60))){
    t.setResponseSlaStatus(SlaStatus.BREACHED);t.setBreached(true);t.setFirstBreachAt(now);t.setBreachReason("First response SLA exceeded");changed=true;
   } else if(t.getFirstResponseAt()!=null && t.getFirstResponseAt().isAfter(t.getCreatedAt().plusSeconds(t.getResponseLimitMinutes()*60))){
    t.setResponseSlaStatus(SlaStatus.BREACHED);t.setBreached(true);t.setFirstBreachAt(now);t.setBreachReason("First response SLA exceeded");changed=true;
   }
   if(!t.isBreached() && t.getResolvedAt()==null && now.isAfter(t.getCreatedAt().plusSeconds(t.getResolutionLimitMinutes()*60))){
    t.setResolutionSlaStatus(SlaStatus.BREACHED);t.setBreached(true);t.setFirstBreachAt(now);t.setBreachReason("Resolution SLA exceeded");changed=true;
   } else if(!t.isBreached() && t.getResolvedAt()!=null && t.getResolvedAt().isAfter(t.getCreatedAt().plusSeconds(t.getResolutionLimitMinutes()*60))){
    t.setResolutionSlaStatus(SlaStatus.BREACHED);t.setBreached(true);t.setFirstBreachAt(now);t.setBreachReason("Resolution SLA exceeded");changed=true;
   }
  }
  if(t.getFirstResponseAt()!=null && t.getResponseSlaStatus()!=SlaStatus.BREACHED && t.getResponseSlaStatus()!=SlaStatus.COMPLETED){t.setResponseSlaStatus(SlaStatus.COMPLETED);changed=true;}
  if(t.getResolvedAt()!=null && t.getResolutionSlaStatus()!=SlaStatus.BREACHED && t.getResolutionSlaStatus()!=SlaStatus.COMPLETED){t.setResolutionSlaStatus(SlaStatus.COMPLETED);changed=true;}
  return changed;
 }
 public List<Ticket> breaches(){return tickets.findByBreachedTrueOrderByFirstBreachAtDesc();}
 public TicketReport report(){
  List<Ticket> all=tickets.findAll();
  return new TicketReport(all.size(),all.stream().filter(t->t.getStatus()==TicketStatus.OPEN).count(),
   all.stream().filter(t->t.getStatus()==TicketStatus.IN_PROGRESS).count(),
   all.stream().filter(t->t.getStatus()==TicketStatus.RESOLVED).count(),
   all.stream().filter(Ticket::isBreached).count(),all.stream().filter(t->!t.isBreached()).count());
 }
 public Ticket getAuthorized(String id,String userId,Role role){
  Ticket t=get(id);
  boolean allowed=role==Role.ADMIN || (role==Role.REQUESTER&&userId.equals(t.getRequesterId()))
   || (role==Role.AGENT&&userId.equals(t.getAssignedAgentId()));
  if(!allowed)throw new AccessDeniedException("You are not allowed to view this ticket.");
  return t;
 }
}

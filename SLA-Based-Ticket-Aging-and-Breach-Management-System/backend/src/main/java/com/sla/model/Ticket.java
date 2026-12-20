package com.sla.model;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;
@Document("sla_tickets")
public class Ticket {
 @Id private String id;
 private String title, description, requesterId, assignedAgentId;
 private TicketPriority priority;
 private TicketStatus status=TicketStatus.OPEN;
 private Instant createdAt=Instant.now(), firstResponseAt, lastResponseAt, resolvedAt, firstBreachAt;
 private long responseLimitMinutes, resolutionLimitMinutes;
 private SlaStatus responseSlaStatus=SlaStatus.WITHIN_SLA, resolutionSlaStatus=SlaStatus.WITHIN_SLA;
 private boolean breached=false;
 private String breachReason;
 public String getId(){return id;} public void setId(String v){id=v;}
 public String getTitle(){return title;} public void setTitle(String v){title=v;}
 public String getDescription(){return description;} public void setDescription(String v){description=v;}
 public String getRequesterId(){return requesterId;} public void setRequesterId(String v){requesterId=v;}
 public String getAssignedAgentId(){return assignedAgentId;} public void setAssignedAgentId(String v){assignedAgentId=v;}
 public TicketPriority getPriority(){return priority;} public void setPriority(TicketPriority v){priority=v;}
 public TicketStatus getStatus(){return status;} public void setStatus(TicketStatus v){status=v;}
 public Instant getCreatedAt(){return createdAt;} public void setCreatedAt(Instant v){createdAt=v;}
 public Instant getFirstResponseAt(){return firstResponseAt;} public void setFirstResponseAt(Instant v){firstResponseAt=v;}
 public Instant getLastResponseAt(){return lastResponseAt;} public void setLastResponseAt(Instant v){lastResponseAt=v;}
 public Instant getResolvedAt(){return resolvedAt;} public void setResolvedAt(Instant v){resolvedAt=v;}
 public Instant getFirstBreachAt(){return firstBreachAt;} public void setFirstBreachAt(Instant v){firstBreachAt=v;}
 public long getResponseLimitMinutes(){return responseLimitMinutes;} public void setResponseLimitMinutes(long v){responseLimitMinutes=v;}
 public long getResolutionLimitMinutes(){return resolutionLimitMinutes;} public void setResolutionLimitMinutes(long v){resolutionLimitMinutes=v;}
 public SlaStatus getResponseSlaStatus(){return responseSlaStatus;} public void setResponseSlaStatus(SlaStatus v){responseSlaStatus=v;}
 public SlaStatus getResolutionSlaStatus(){return resolutionSlaStatus;} public void setResolutionSlaStatus(SlaStatus v){resolutionSlaStatus=v;}
 public boolean isBreached(){return breached;} public void setBreached(boolean v){breached=v;}
 public String getBreachReason(){return breachReason;} public void setBreachReason(String v){breachReason=v;}
}

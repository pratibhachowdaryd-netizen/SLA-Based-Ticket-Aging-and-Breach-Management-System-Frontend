package com.sla.model;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;
@Document("sla_rules")
@CompoundIndex(name="priority_unique",def="{'priority':1}",unique=true)
public class SlaRule {
 @Id private String id;
 private TicketPriority priority;
 private long responseTimeLimitMinutes;
 private long resolutionTimeLimitMinutes;
 private Instant updatedAt=Instant.now();
 public String getId(){return id;} public void setId(String v){id=v;}
 public TicketPriority getPriority(){return priority;} public void setPriority(TicketPriority v){priority=v;}
 public long getResponseTimeLimitMinutes(){return responseTimeLimitMinutes;} public void setResponseTimeLimitMinutes(long v){responseTimeLimitMinutes=v;}
 public long getResolutionTimeLimitMinutes(){return resolutionTimeLimitMinutes;} public void setResolutionTimeLimitMinutes(long v){resolutionTimeLimitMinutes=v;}
 public Instant getUpdatedAt(){return updatedAt;} public void setUpdatedAt(Instant v){updatedAt=v;}
}

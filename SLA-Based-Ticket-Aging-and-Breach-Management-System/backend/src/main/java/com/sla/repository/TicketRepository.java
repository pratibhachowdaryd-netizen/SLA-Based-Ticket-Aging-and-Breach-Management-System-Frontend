package com.sla.repository;
import com.sla.model.Ticket;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
public interface TicketRepository extends MongoRepository<Ticket,String> {
 List<Ticket> findByRequesterIdOrderByCreatedAtDesc(String requesterId);
 List<Ticket> findByAssignedAgentIdOrderByCreatedAtDesc(String agentId);
 List<Ticket> findAllByOrderByCreatedAtDesc();
 List<Ticket> findByBreachedTrueOrderByFirstBreachAtDesc();
}

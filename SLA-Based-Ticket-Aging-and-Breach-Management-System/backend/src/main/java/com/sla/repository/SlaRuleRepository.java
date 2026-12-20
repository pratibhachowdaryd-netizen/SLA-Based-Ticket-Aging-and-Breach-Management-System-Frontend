package com.sla.repository;
import com.sla.model.*;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;
public interface SlaRuleRepository extends MongoRepository<SlaRule,String> {
 Optional<SlaRule> findByPriority(TicketPriority priority);
}

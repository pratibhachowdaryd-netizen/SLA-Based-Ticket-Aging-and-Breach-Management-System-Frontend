package com.sla.repository;
import com.sla.model.User;
import com.sla.model.Role;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.*;
public interface UserRepository extends MongoRepository<User,String> {
 Optional<User> findByEmail(String email);
 List<User> findByRole(Role role);
 boolean existsByEmail(String email);
}

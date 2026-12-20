package com.sla.service;
import com.sla.model.*;
import com.sla.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
@Component
public class AdminBootstrap implements CommandLineRunner {
 private final UserRepository users; private final SlaRuleRepository rules; private final PasswordEncoder encoder;
 @Value("${app.admin.name:}") private String name;
 @Value("${app.admin.email:}") private String email;
 @Value("${app.admin.password:}") private String password;
 public AdminBootstrap(UserRepository users,SlaRuleRepository rules,PasswordEncoder encoder){this.users=users;this.rules=rules;this.encoder=encoder;}
 @Override public void run(String... args){
  if(email!=null&&!email.isBlank()&&password!=null&&!password.isBlank()&&!users.existsByEmail(email.toLowerCase())){
   User admin=new User();admin.setName(name);admin.setEmail(email.trim().toLowerCase());admin.setPassword(encoder.encode(password));admin.setRole(Role.ADMIN);users.save(admin);
  }
 }
}

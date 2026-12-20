package com.sla;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;
@SpringBootApplication
@EnableScheduling
public class SlaBasedTicketAgingApplication {
 public static void main(String[] args) { SpringApplication.run(SlaBasedTicketAgingApplication.class, args); }
}

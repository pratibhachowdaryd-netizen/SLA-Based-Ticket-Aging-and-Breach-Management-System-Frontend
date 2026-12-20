package com.sla.config;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.*;
import io.swagger.v3.oas.models.security.*;
import io.swagger.v3.oas.models.Components;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
@Configuration
public class OpenApiConfig {
 @Bean public OpenAPI slaOpenAPI() {
  final String scheme="bearerAuth";
  return new OpenAPI().info(new Info().title("SLA-Based Ticket Aging and Breach Management API")
   .description("JWT-secured APIs for requesters, agents and administrators.").version("1.0.0"))
   .addSecurityItem(new SecurityRequirement().addList(scheme))
   .components(new Components().addSecuritySchemes(scheme,new SecurityScheme().name(scheme)
    .type(SecurityScheme.Type.HTTP).scheme("bearer").bearerFormat("JWT")));
 }
}

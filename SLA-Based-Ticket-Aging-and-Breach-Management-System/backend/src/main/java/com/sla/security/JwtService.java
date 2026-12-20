package com.sla.security;
import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
@Service
public class JwtService {
 private final SecretKey key; private final long expirationMs;
 public JwtService(@Value("${app.jwt.secret}") String secret,@Value("${app.jwt.expiration-ms}") long expirationMs) {
  byte[] bytes=secret.getBytes(StandardCharsets.UTF_8);
  if(bytes.length<32) throw new IllegalArgumentException("JWT_SECRET must be at least 32 bytes.");
  this.key=Keys.hmacShaKeyFor(bytes); this.expirationMs=expirationMs;
 }
 public String generateToken(UserDetails user) {
  Instant now=Instant.now();
  return Jwts.builder().subject(user.getUsername()).issuedAt(Date.from(now))
   .expiration(Date.from(now.plusMillis(expirationMs))).signWith(key).compact();
 }
 public String extractUsername(String token) {
  return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload().getSubject();
 }
 public boolean isValid(String token,UserDetails user) {
  try { return extractUsername(token).equals(user.getUsername())
    && Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload().getExpiration().after(new Date()); }
  catch(JwtException | IllegalArgumentException ex) { return false; }
 }
}

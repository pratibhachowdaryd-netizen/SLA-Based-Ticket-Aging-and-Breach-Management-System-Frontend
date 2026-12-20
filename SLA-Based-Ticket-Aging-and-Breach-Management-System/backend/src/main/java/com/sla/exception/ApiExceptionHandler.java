package com.sla.exception;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import java.time.Instant;
import java.util.Map;
@RestControllerAdvice
public class ApiExceptionHandler {
 @ExceptionHandler(IllegalArgumentException.class) ResponseEntity<?> bad(IllegalArgumentException e){return response(HttpStatus.BAD_REQUEST,e.getMessage());}
 @ExceptionHandler(IllegalStateException.class) ResponseEntity<?> state(IllegalStateException e){return response(HttpStatus.BAD_REQUEST,e.getMessage());}
 @ExceptionHandler(java.util.NoSuchElementException.class) ResponseEntity<?> missing(Exception e){return response(HttpStatus.NOT_FOUND,e.getMessage());}
 @ExceptionHandler(AccessDeniedException.class) ResponseEntity<?> denied(Exception e){return response(HttpStatus.FORBIDDEN,e.getMessage());}
 @ExceptionHandler(BadCredentialsException.class) ResponseEntity<?> credentials(Exception e){return response(HttpStatus.UNAUTHORIZED,"Invalid email or password.");}
 @ExceptionHandler(DuplicateKeyException.class) ResponseEntity<?> duplicate(Exception e){return response(HttpStatus.CONFLICT,"A record with this unique value already exists.");}
 @ExceptionHandler(MethodArgumentNotValidException.class) ResponseEntity<?> validation(MethodArgumentNotValidException e){
  String message=e.getBindingResult().getFieldErrors().stream().findFirst().map(x->x.getField()+": "+x.getDefaultMessage()).orElse("Invalid request.");
  return response(HttpStatus.BAD_REQUEST,message);
 }
 private ResponseEntity<?> response(HttpStatus status,String message){return ResponseEntity.status(status).body(Map.of("timestamp",Instant.now().toString(),"status",status.value(),"error",status.getReasonPhrase(),"message",message==null?"Request failed":message));}
}

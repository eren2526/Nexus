package com.nexus.controller;
import com.nexus.dto.AuthDtos.*;
import com.nexus.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
@RestController @RequestMapping("/api/v1/auth")
public class AuthController {
    private final AuthService service;
    public AuthController(AuthService service){this.service=service;}
    @PostMapping("/register") public AuthResponse register(@Valid @RequestBody RegisterRequest r){return service.register(r);}
    @PostMapping("/login") public AuthResponse login(@Valid @RequestBody LoginRequest r){return service.login(r);}
    @GetMapping("/me") public UserResponse me(Authentication auth){return service.me(auth.getName());}
    @PostMapping("/logout") public Map<String,String> logout(){return Map.of("message","Discard the bearer token on the client.");}
}
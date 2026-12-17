package com.nexus.service;

import com.nexus.dto.AuthDtos.*;
import com.nexus.entity.User;
import com.nexus.repository.UserRepository;
import com.nexus.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {
    private final UserRepository users; private final PasswordEncoder encoder; private final JwtService jwt;
    public AuthService(UserRepository users,PasswordEncoder encoder,JwtService jwt){this.users=users;this.encoder=encoder;this.jwt=jwt;}
    @Transactional public AuthResponse register(RegisterRequest r){
        String email=r.email().trim().toLowerCase();
        if(users.existsByEmailIgnoreCase(email)) throw new ResponseStatusException(HttpStatus.CONFLICT,"Email is already registered.");
        User user=users.save(new User(r.name().trim(),email,encoder.encode(r.password())));
        return response(user);
    }
    @Transactional(readOnly=true) public AuthResponse login(LoginRequest r){
        User user=users.findByEmailIgnoreCase(r.email().trim()).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Invalid email or password."));
        if(!encoder.matches(r.password(),user.getPasswordHash())) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Invalid email or password.");
        return response(user);
    }
    @Transactional(readOnly=true) public UserResponse me(String email){
        User u=users.findByEmailIgnoreCase(email).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED,"User not found."));
        return new UserResponse(u.getId(),u.getName(),u.getEmail());
    }
    private AuthResponse response(User u){return new AuthResponse(jwt.generateToken(u.getEmail()),"Bearer",new UserResponse(u.getId(),u.getName(),u.getEmail()));}
}
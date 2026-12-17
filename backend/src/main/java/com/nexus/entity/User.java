package com.nexus.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "users")
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false, length = 80) private String name;
    @Column(nullable = false, unique = true, length = 160) private String email;
    @Column(name = "password_hash", nullable = false) private String passwordHash;
    @Column(nullable = false, updatable = false) private Instant createdAt;
    protected User() {}
    public User(String name, String email, String passwordHash) {
        this.name=name; this.email=email; this.passwordHash=passwordHash; this.createdAt=Instant.now();
    }
    @PrePersist void prePersist() { if (createdAt == null) createdAt=Instant.now(); }
    public Long getId(){return id;} public String getName(){return name;}
    public String getEmail(){return email;} public String getPasswordHash(){return passwordHash;}
    public Instant getCreatedAt(){return createdAt;}
}
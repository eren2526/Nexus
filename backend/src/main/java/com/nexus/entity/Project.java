package com.nexus.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "projects")
public class Project {
    @Id private UUID id;
    @Column(nullable=false, length=120) private String name;
    @Column(length=2000) private String description;
    @Column(nullable=false, length=20) private String status;
    @ManyToOne(fetch=FetchType.LAZY, optional=false) @JoinColumn(name="owner_id", nullable=false) private User owner;
    @Column(nullable=false, updatable=false) private Instant createdAt;
    @Column(nullable=false) private Instant updatedAt;
    protected Project() {}
    public Project(String name, String description, User owner) {
        this.id=UUID.randomUUID(); this.name=name; this.description=description; this.status="ACTIVE";
        this.owner=owner; this.createdAt=Instant.now(); this.updatedAt=this.createdAt;
    }
    public void update(String name, String description, String status) {
        this.name=name; this.description=description; this.status=status; this.updatedAt=Instant.now();
    }
    public UUID getId(){return id;} public String getName(){return name;} public String getDescription(){return description;}
    public String getStatus(){return status;} public User getOwner(){return owner;}
    public Instant getCreatedAt(){return createdAt;} public Instant getUpdatedAt(){return updatedAt;}
}
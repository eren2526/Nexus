package com.nexus.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "tasks")
public class Task {
    @Id private UUID id;
    @Column(nullable=false, length=160) private String title;
    @Column(length=3000) private String description;
    @Column(nullable=false, length=20) private String status;
    @Column(nullable=false, length=20) private String priority;
    private LocalDate dueDate;
    @ManyToOne(fetch=FetchType.LAZY, optional=false) @JoinColumn(name="project_id", nullable=false) private Project project;
    @Column(nullable=false, updatable=false) private Instant createdAt;
    @Column(nullable=false) private Instant updatedAt;
    protected Task() {}
    public Task(String title, String description, String priority, LocalDate dueDate, Project project) {
        this.id=UUID.randomUUID(); this.title=title; this.description=description; this.priority=priority;
        this.status="TODO"; this.dueDate=dueDate; this.project=project; this.createdAt=Instant.now(); this.updatedAt=this.createdAt;
    }
    public void update(String title,String description,String priority,LocalDate dueDate) {
        this.title=title; this.description=description; this.priority=priority; this.dueDate=dueDate; this.updatedAt=Instant.now();
    }
    public void changeStatus(String status){this.status=status;this.updatedAt=Instant.now();}
    public UUID getId(){return id;} public String getTitle(){return title;} public String getDescription(){return description;}
    public String getStatus(){return status;} public String getPriority(){return priority;} public LocalDate getDueDate(){return dueDate;}
    public Project getProject(){return project;} public Instant getCreatedAt(){return createdAt;} public Instant getUpdatedAt(){return updatedAt;}
}
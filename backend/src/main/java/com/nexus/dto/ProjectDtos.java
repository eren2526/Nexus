package com.nexus.dto;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.UUID;
public final class ProjectDtos {
    private ProjectDtos(){}
    public record ProjectRequest(@NotBlank @Size(max=120) String name,@Size(max=2000) String description,String status){}
    public record ProjectResponse(UUID id,String name,String description,String status,Instant createdAt,Instant updatedAt){}
}
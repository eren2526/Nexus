package com.nexus.dto;
import jakarta.validation.constraints.*;
import java.time.*;
import java.util.UUID;
public final class TaskDtos {
    private TaskDtos(){}
    public record TaskRequest(@NotBlank @Size(max=160) String title,@Size(max=3000) String description,String priority,LocalDate dueDate){}
    public record StatusRequest(@NotBlank String status){}
    public record TaskResponse(UUID id,UUID projectId,String title,String description,String status,String priority,LocalDate dueDate,Instant createdAt,Instant updatedAt){}
}
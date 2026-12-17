package com.nexus.controller;
import com.nexus.dto.TaskDtos.*;
import com.nexus.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.*;
@RestController
public class TaskController {
 private final TaskService service;
 public TaskController(TaskService service){this.service=service;}
 @GetMapping("/api/v1/projects/{projectId}/tasks") public List<TaskResponse> list(Authentication a,@PathVariable UUID projectId){return service.list(a.getName(),projectId);}
 @PostMapping("/api/v1/projects/{projectId}/tasks") @ResponseStatus(HttpStatus.CREATED) public TaskResponse create(Authentication a,@PathVariable UUID projectId,@Valid @RequestBody TaskRequest r){return service.create(a.getName(),projectId,r);}
 @GetMapping("/api/v1/tasks/{id}") public TaskResponse get(Authentication a,@PathVariable UUID id){return service.get(a.getName(),id);}
 @PutMapping("/api/v1/tasks/{id}") public TaskResponse update(Authentication a,@PathVariable UUID id,@Valid @RequestBody TaskRequest r){return service.update(a.getName(),id,r);}
 @PatchMapping("/api/v1/tasks/{id}/status") public TaskResponse status(Authentication a,@PathVariable UUID id,@Valid @RequestBody StatusRequest r){return service.status(a.getName(),id,r);}
 @DeleteMapping("/api/v1/tasks/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void delete(Authentication a,@PathVariable UUID id){service.delete(a.getName(),id);}
}
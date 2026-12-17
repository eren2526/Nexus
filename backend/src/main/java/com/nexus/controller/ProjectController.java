package com.nexus.controller;
import com.nexus.dto.ProjectDtos.*;
import com.nexus.service.ProjectService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.*;
@RestController @RequestMapping("/api/v1/projects")
public class ProjectController {
 private final ProjectService service;
 public ProjectController(ProjectService service){this.service=service;}
 @GetMapping public List<ProjectResponse> list(Authentication a){return service.list(a.getName());}
 @PostMapping @ResponseStatus(HttpStatus.CREATED) public ProjectResponse create(Authentication a,@Valid @RequestBody ProjectRequest r){return service.create(a.getName(),r);}
 @GetMapping("/{id}") public ProjectResponse get(Authentication a,@PathVariable UUID id){return service.get(a.getName(),id);}
 @PutMapping("/{id}") public ProjectResponse update(Authentication a,@PathVariable UUID id,@Valid @RequestBody ProjectRequest r){return service.update(a.getName(),id,r);}
 @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void delete(Authentication a,@PathVariable UUID id){service.delete(a.getName(),id);}
}
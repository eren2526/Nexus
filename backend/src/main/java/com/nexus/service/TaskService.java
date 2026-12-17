package com.nexus.service;

import com.nexus.dto.TaskDtos.*;
import com.nexus.entity.*;
import com.nexus.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.*;
@Service
public class TaskService {
    private final TaskRepository tasks; private final ProjectRepository projects;
    public TaskService(TaskRepository t,ProjectRepository p){tasks=t;projects=p;}
    @Transactional(readOnly=true) public List<TaskResponse> list(String email,UUID projectId){requireProject(email,projectId);return tasks.findAllByProjectIdAndProjectOwnerEmailOrderByCreatedAtDesc(projectId,email).stream().map(this::view).toList();}
    @Transactional public TaskResponse create(String email,UUID projectId,TaskRequest r){Project p=requireProject(email,projectId);return view(tasks.save(new Task(r.title().trim(),r.description(),priority(r.priority()),r.dueDate(),p)));}
    @Transactional(readOnly=true) public TaskResponse get(String email,UUID id){return view(owned(email,id));}
    @Transactional public TaskResponse update(String email,UUID id,TaskRequest r){Task t=owned(email,id);t.update(r.title().trim(),r.description(),priority(r.priority()),r.dueDate());return view(t);}
    @Transactional public TaskResponse status(String email,UUID id,StatusRequest r){Task t=owned(email,id);String s=r.status().toUpperCase();if(!List.of("TODO","IN_PROGRESS","DONE").contains(s))throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Task status must be TODO, IN_PROGRESS, or DONE.");t.changeStatus(s);return view(t);}
    @Transactional public void delete(String email,UUID id){tasks.delete(owned(email,id));}
    private Project requireProject(String email,UUID id){return projects.findByIdAndOwnerEmail(id,email).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Project not found."));}
    private Task owned(String email,UUID id){return tasks.findByIdAndProjectOwnerEmail(id,email).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Task not found."));}
    private String priority(String p){String v=p==null||p.isBlank()?"MEDIUM":p.toUpperCase();if(!List.of("LOW","MEDIUM","HIGH").contains(v))throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Priority must be LOW, MEDIUM, or HIGH.");return v;}
    private TaskResponse view(Task t){return new TaskResponse(t.getId(),t.getProject().getId(),t.getTitle(),t.getDescription(),t.getStatus(),t.getPriority(),t.getDueDate(),t.getCreatedAt(),t.getUpdatedAt());}
}
package com.nexus.service;

import com.nexus.dto.ProjectDtos.*;
import com.nexus.entity.*;
import com.nexus.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.*;
@Service
public class ProjectService {
    private final ProjectRepository projects; private final UserRepository users; private final TaskRepository tasks;
    public ProjectService(ProjectRepository p,UserRepository u,TaskRepository t){projects=p;users=u;tasks=t;}
    @Transactional(readOnly=true) public List<ProjectResponse> list(String email){return projects.findAllByOwnerEmailOrderByUpdatedAtDesc(email).stream().map(this::view).toList();}
    @Transactional public ProjectResponse create(String email,ProjectRequest r){
        User owner=users.findByEmailIgnoreCase(email).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED,"User not found."));
        String status=normalizeStatus(r.status()==null?"ACTIVE":r.status());
        Project p=new Project(r.name().trim(),r.description(),owner); p.update(p.getName(),p.getDescription(),status);
        return view(projects.save(p));
    }
    @Transactional(readOnly=true) public ProjectResponse get(String email,UUID id){return view(owned(email,id));}
    @Transactional public ProjectResponse update(String email,UUID id,ProjectRequest r){
        Project p=owned(email,id); String status=r.status()==null||r.status().isBlank()?p.getStatus():normalizeStatus(r.status());
        p.update(r.name().trim(),r.description(),status); return view(p);
    }
    @Transactional public void delete(String email,UUID id){Project p=owned(email,id);tasks.deleteAllByProjectId(id);projects.delete(p);}
    private Project owned(String email,UUID id){return projects.findByIdAndOwnerEmail(id,email).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Project not found."));}
    private String normalizeStatus(String s){String v=s.toUpperCase();if(!List.of("ACTIVE","COMPLETED","ARCHIVED").contains(v))throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Project status must be ACTIVE, COMPLETED, or ARCHIVED.");return v;}
    private ProjectResponse view(Project p){return new ProjectResponse(p.getId(),p.getName(),p.getDescription(),p.getStatus(),p.getCreatedAt(),p.getUpdatedAt());}
}
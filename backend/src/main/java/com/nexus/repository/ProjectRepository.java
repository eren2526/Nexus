package com.nexus.repository;
import com.nexus.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface ProjectRepository extends JpaRepository<Project,UUID> {
    List<Project> findAllByOwnerEmailOrderByUpdatedAtDesc(String email);
    Optional<Project> findByIdAndOwnerEmail(UUID id,String email);
}
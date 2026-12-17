package com.nexus.repository;
import com.nexus.entity.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface TaskRepository extends JpaRepository<Task,UUID> {
    List<Task> findAllByProjectIdAndProjectOwnerEmailOrderByCreatedAtDesc(UUID projectId,String email);
    Optional<Task> findByIdAndProjectOwnerEmail(UUID id,String email);
    void deleteAllByProjectId(UUID projectId);
}
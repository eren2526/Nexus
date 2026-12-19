package com.nexus.backend.project;

/** Persistence queries for projects, including owner-scoped retrieval. */
public interface ProjectRepository {
    // TODO: Extend the appropriate Spring Data repository and add queries scoped by project and owner.
    // Think about: why is findById alone unsafe in a multi-user application?
}

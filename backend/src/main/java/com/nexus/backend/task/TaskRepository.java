package com.nexus.backend.task;

/** Database access for tasks, including project/owner-scoped retrieval. */
public interface TaskRepository {
    // TODO: Extend the appropriate Spring Data repository and add scoped query methods.
    // Think about: how can a task query prove its parent project belongs to the caller?
}

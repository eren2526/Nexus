import { apiRequest } from './apiClient.js'

function convertTaskStatusToLabel(status) {
  if (status === 'TODO') {
    return 'To do'
  }

  if (status === 'IN_PROGRESS') {
    return 'In progress'
  }

  if (status === 'DONE') {
    return 'Done'
  }

  return status
}

function convertTaskStatusToApi(status) {
  if (status === 'To do') {
    return 'TODO'
  }

  if (status === 'In progress') {
    return 'IN_PROGRESS'
  }

  if (status === 'Done') {
    return 'DONE'
  }

  return status
}

function convertTaskFromApi(task) {
  return {
    ...task,
    project: task.projectName || '',
    status: convertTaskStatusToLabel(task.status),
    priority: task.priority,
    due: task.dueDate || '',
    tag: '',
  }
}

// Get tasks for one project.
export async function getProjectTasks(projectId, token) {
  const tasks = await apiRequest('/projects/' + projectId + '/tasks', { token })
  return tasks.map(convertTaskFromApi)
}

// Create a task inside a project.
export async function createTask(projectId, taskDetails, token) {
  const requestBody = {
    title: taskDetails.title,
    description: taskDetails.description || '',
    priority: taskDetails.priority,
    dueDate: taskDetails.dueDate,
  }

  const task = await apiRequest('/projects/' + projectId + '/tasks', {
    method: 'POST',
    token,
    body: JSON.stringify(requestBody),
  })

  return convertTaskFromApi(task)
}

// Update a task's status.
export async function updateTaskStatus(taskId, status, token) {
  const requestBody = {
    status: convertTaskStatusToApi(status),
  }

  const task = await apiRequest('/tasks/' + taskId + '/status', {
    method: 'PATCH',
    token,
    body: JSON.stringify(requestBody),
  })

  return convertTaskFromApi(task)
}

// Update all editable task fields.
export async function updateTask(taskId, taskDetails, token) {
  const requestBody = {
    title: taskDetails.title,
    description: taskDetails.description,
    priority: taskDetails.priority,
    dueDate: taskDetails.dueDate,
  }

  const task = await apiRequest('/tasks/' + taskId, {
    method: 'PUT',
    token,
    body: JSON.stringify(requestBody),
  })

  return convertTaskFromApi(task)
}

// Delete a task.
export function deleteTask(taskId, token) {
  return apiRequest('/tasks/' + taskId, {
    method: 'DELETE',
    token,
  })
}

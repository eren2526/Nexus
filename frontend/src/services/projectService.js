import { apiRequest } from './apiClient.js'

function convertProjectFromApi(project) {
  return {
    ...project,
    status: convertProjectStatusToLabel(project.status),
    color: 'violet',
    due: '',
  }
}

function convertProjectStatusToLabel(status) {
  if (status === 'ACTIVE') {
    return 'In progress'
  }

  if (status === 'COMPLETED') {
    return 'Completed'
  }

  if (status === 'ARCHIVED') {
    return 'Archived'
  }

  return status
}

function convertProjectStatusToApi(status) {
  if (status === 'In progress') {
    return 'ACTIVE'
  }

  return status
}

// Get projects belonging to the signed-in user.
export async function getProjects(token) {
  const projects = await apiRequest('/projects', { token })
  return projects.map(convertProjectFromApi)
}

// Get one project by its ID.
export async function getProject(projectId, token) {
  const project = await apiRequest('/projects/' + projectId, { token })
  return convertProjectFromApi(project)
}

// Create a project.
export async function createProject(projectDetails, token) {
  const requestBody = {
    name: projectDetails.name,
    description: projectDetails.description,
    status: convertProjectStatusToApi(projectDetails.status),
  }

  const project = await apiRequest('/projects', {
    method: 'POST',
    token,
    body: JSON.stringify(requestBody),
  })

  return convertProjectFromApi(project)
}

// Update a project.
export async function updateProject(projectId, projectDetails, token) {
  const requestBody = {
    name: projectDetails.name,
    description: projectDetails.description,
    status: convertProjectStatusToApi(projectDetails.status),
  }

  const project = await apiRequest('/projects/' + projectId, {
    method: 'PUT',
    token,
    body: JSON.stringify(requestBody),
  })

  return convertProjectFromApi(project)
}

// Delete a project.
export function deleteProject(projectId, token) {
  return apiRequest('/projects/' + projectId, {
    method: 'DELETE',
    token,
  })
}

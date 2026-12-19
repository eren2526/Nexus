import { useEffect, useMemo, useState } from 'react'
import './App.css'

import { navGroups } from './data/workspaceData.js'
import { Avatar, Icon, Modal } from './components/Common.jsx'
import {
  AuthScreen,
  Calendar,
  Inbox,
  Overview,
  ProjectDetails,
  Projects,
  Settings,
  Tasks,
} from './pages/WorkspacePages.jsx'

import {
  getCurrentUser,
  login,
  logout,
  register,
} from './services/authService.js'
import {
  createProject,
  getProjects,
} from './services/projectService.js'
import {
  createTask,
  getProjectTasks,
  updateTaskStatus,
} from './services/taskService.js'

const EMPTY_TASK = {
  title: '',
  project: '',
  priority: 'MEDIUM',
  due: '',
}

const EMPTY_PROJECT = {
  name: '',
  description: '',
  status: 'ACTIVE',
}

function getErrorMessage(error) {
  if (error.status === 0) {
    return 'Cannot reach the backend. Start your Spring Boot server and try again.'
  }

  if (error.status === 401) {
    return 'Your session has expired. Please log in again.'
  }

  return error.message || 'Something went wrong. Please try again.'
}

export default function App() {
  const [page, setPage] = useState('My dashboard')
  const [accountMenu, setAccountMenu] = useState(false)
  const [authMode, setAuthMode] = useState('')
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('nexus_token'))
  const [projects, setProjects] = useState([])
  const [tasks, setTasks] = useState([])
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [modal, setModal] = useState('')
  const [toast, setToast] = useState('')
  const [selectedProject, setSelectedProject] = useState(null)
  const [taskDraft, setTaskDraft] = useState(EMPTY_TASK)
  const [projectDraft, setProjectDraft] = useState(EMPTY_PROJECT)
  const [mobileNav, setMobileNav] = useState(false)
  const [loading, setLoading] = useState(false)
  const [pageError, setPageError] = useState('')

  const isLoggedIn = Boolean(token)

  const done = tasks.filter((task) => task.status === 'Done').length
  const active = tasks.filter((task) => task.status !== 'Done').length

  const visibleTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesStatus = filter === 'All' || task.status === filter
      const searchText = (task.title + ' ' + task.project).toLowerCase()
      const matchesSearch = searchText.includes(query.toLowerCase())

      return matchesStatus && matchesSearch
    })
  }, [tasks, filter, query])

  const displayProjects = useMemo(() => {
    return projects.map((project) => {
      const projectTasks = tasks.filter((task) => task.projectId === project.id)
      const completedTasks = projectTasks.filter((task) => task.status === 'Done')

      let progress = 0

      if (projectTasks.length > 0) {
        progress = Math.round((completedTasks.length / projectTasks.length) * 100)
      }

      return {
        ...project,
        tasks: projectTasks.length,
        done: completedTasks.length,
        progress,
      }
    })
  }, [projects, tasks])

  const currentSelectedProject = displayProjects.find(
    (project) => project.id === selectedProject?.id,
  )

  const upcoming = tasks
    .filter((task) => task.status !== 'Done')
    .slice(0, 4)

  function notify(message) {
    setToast(message)
    window.setTimeout(() => {
      setToast('')
    }, 3000)
  }

  function goToPage(name) {
    setPage(name)
    setQuery('')
    setFilter('All')
    setMobileNav(false)
    setSelectedProject(null)
    setPageError('')
  }

  function openProject(project) {
    setSelectedProject(project)
    setPage('Project details')
  }

  function openAuth(mode) {
    setAuthMode(mode)
    setAccountMenu(false)
    setPageError('')
  }

  async function loadWorkspace() {
    setLoading(true)
    setPageError('')

    try {
      const projectList = await getProjects(token)
      setProjects(projectList)

      const taskLists = await Promise.all(
        projectList.map((project) => getProjectTasks(project.id, token)),
      )

      const allTasks = taskLists.flat()
      setTasks(allTasks)
    } catch (error) {
      setPageError(getErrorMessage(error))

      if (error.status === 401) {
        handleLoggedOut()
      }
    } finally {
      setLoading(false)
    }
  }

  function handleLoggedOut() {
    localStorage.removeItem('nexus_token')
    setToken(null)
    setUser(null)
    setProjects([])
    setTasks([])
    setAuthMode('login')
  }

  useEffect(() => {
    async function checkSession() {
      if (!token) {
        setAuthMode('login')
        return
      }

      setLoading(true)

      try {
        const currentUser = await getCurrentUser(token)
        setUser(currentUser)
        setAuthMode('')
      } catch (error) {
        handleLoggedOut()
      } finally {
        setLoading(false)
      }
    }

    checkSession()
  }, [])

  useEffect(() => {
    if (token && !authMode) {
      loadWorkspace()
    }
  }, [token, authMode])

  async function handleAuthSubmit(event) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    const name = formData.get('name')
    const email = formData.get('email')
    const password = formData.get('password')
    const confirmPassword = formData.get('confirmPassword')

    if (authMode === 'signup' && password !== confirmPassword) {
      notify('The passwords do not match.')
      return
    }

    setLoading(true)
    setPageError('')

    try {
      let response

      if (authMode === 'signup') {
        response = await register({ name, email, password })
      } else {
        response = await login({ email, password })
      }

      localStorage.setItem('nexus_token', response.token)
      setToken(response.token)
      setUser(response.user)
      setAuthMode('')
      notify('You are logged in.')
    } catch (error) {
      setPageError(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  async function handleLogout() {
    try {
      await logout(token)
    } catch (error) {
      // Clear the local session even if the server logout request fails.
    }

    handleLoggedOut()
    notify('You have been logged out.')
  }

  async function handleAddProject(event) {
    event.preventDefault()

    if (!projectDraft.name.trim()) {
      return
    }

    setLoading(true)
    setPageError('')

    try {
      const newProject = await createProject(projectDraft, token)
      setProjects((currentProjects) => [...currentProjects, newProject])
      setModal('')
      setProjectDraft(EMPTY_PROJECT)
      notify('Project created.')
    } catch (error) {
      setPageError(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  async function handleAddTask(event) {
    event.preventDefault()

    if (!taskDraft.title.trim() || !taskDraft.project) {
      return
    }

    const selectedProjectForTask = projects.find(
      (project) => project.id === taskDraft.project,
    )

    if (!selectedProjectForTask) {
      notify('Choose a project first.')
      return
    }

    setLoading(true)
    setPageError('')

    try {
      const newTask = await createTask(
        selectedProjectForTask.id,
        {
          title: taskDraft.title,
          priority: taskDraft.priority,
          dueDate: taskDraft.due || null,
        },
        token,
      )

      setTasks((currentTasks) => [...currentTasks, newTask])
      setModal('')
      setTaskDraft({
        ...EMPTY_TASK,
        project: selectedProjectForTask.id,
      })
      notify('Task created.')
    } catch (error) {
      setPageError(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  async function handleUpdateTaskStatus(taskId, status) {
    setPageError('')

    try {
      const updatedTask = await updateTaskStatus(taskId, status, token)

      setTasks((currentTasks) => {
        return currentTasks.map((task) => {
          if (task.id === taskId) {
            return updatedTask
          }

          return task
        })
      })

      notify('Task updated.')
    } catch (error) {
      setPageError(getErrorMessage(error))
    }
  }

  const title = currentSelectedProject && page === 'Project details'
    ? currentSelectedProject.name
    : page

  if (loading && !isLoggedIn) {
    return <div className="loading-screen">Connecting to Nexus...</div>
  }

  if (!isLoggedIn || authMode) {
    return (
      <>
        {pageError && <div className="toast error-toast">{pageError}</div>}
        <AuthScreen
          mode={authMode || 'login'}
          onModeChange={setAuthMode}
          onBack={() => setAuthMode('login')}
          onSubmit={handleAuthSubmit}
          loading={loading}
        />
      </>
    )
  }

  return (
    <div className="app-shell">
      <aside className={'sidebar ' + (mobileNav ? 'sidebar-open' : '')}>
        <div className="brand">
          <span className="brand-mark">n</span>
          <span>nexus</span>
          <span className="brand-beta">BETA</span>
          <button className="mobile-close" onClick={() => setMobileNav(false)}>×</button>
        </div>

        <button className="workspace-switch">
          <span className="workspace-avatar">N</span>
          <span className="workspace-copy">
            <strong>Personal workspace</strong>
            <small>Free plan</small>
          </span>
          <span className="chevron">⌄</span>
        </button>

        <button className="primary-button sidebar-create" onClick={() => setModal('task')}>
          <span>＋</span> Create new task <kbd>N</kbd>
        </button>

        {navGroups.map((group) => (
          <div className="nav-group" key={group.label}>
            <p className="nav-label">{group.label}</p>

            {group.items.map(([name, icon]) => (
              <button
                key={name}
                className={'nav-item ' + (page === name ? 'active' : '')}
                onClick={() => goToPage(name)}
              >
                <Icon>{icon}</Icon>
                {name}
              </button>
            ))}
          </div>
        ))}

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon">✦</div>
            <strong>Make room for big ideas</strong>
            <p>Upgrade your workspace to unlock more possibilities.</p>
            <button onClick={() => notify('Plans are coming soon')}>
              Explore plans <span>↗</span>
            </button>
          </div>

          <div className="profile-row">
            <Avatar initials={user?.name?.charAt(0) || 'U'} />
            <span>
              <strong>{user?.name || 'Account'}</strong>
              <small>{user?.email || ''}</small>
            </span>
            <button className="more-button" onClick={() => goToPage('Settings')}>•••</button>
          </div>
        </div>
      </aside>

      {mobileNav && (
        <div className="mobile-scrim" onClick={() => setMobileNav(false)} />
      )}

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs">
            <button className="mobile-menu" onClick={() => setMobileNav(true)}>☰</button>
            <span>Workspace</span>
            <b>/</b>
            <strong>{title}</strong>
          </div>

          <div className="top-actions">
            <label className="global-search">
              <span>⌕</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search anything..."
              />
              <kbd>⌘ K</kbd>
            </label>

            <div className="account-menu-wrap">
              <button
                className="account-trigger"
                aria-label="Open account menu"
                aria-expanded={accountMenu}
                onClick={() => setAccountMenu((open) => !open)}
              >
                <Avatar initials={user?.name?.charAt(0) || 'U'} />
              </button>

              {accountMenu && (
                <div className="account-dropdown">
                  <div className="account-dropdown-user">
                    <strong>{user?.name}</strong>
                    <small>{user?.email}</small>
                  </div>
                  <button onClick={() => {
                    goToPage('My dashboard')
                    setAccountMenu(false)
                  }}>
                    My dashboard
                  </button>
                  <button onClick={handleLogout}>Log out</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="page-content">
          {pageError && <div className="page-error">{pageError}</div>}
          {loading && <p className="loading-message">Loading workspace data...</p>}

          {page === 'My dashboard' && (
            <Overview
              projects={displayProjects}
              tasks={tasks}
              done={done}
              active={active}
              upcoming={upcoming}
              onPage={goToPage}
              onAdd={() => setModal('task')}
              onProject={openProject}
              onStatus={handleUpdateTaskStatus}
            />
          )}

          {page === 'Projects' && (
            <Projects
              projects={displayProjects.filter((project) => {
                const matchesFilter = filter === 'All' || project.status === filter
                const matchesSearch = project.name.toLowerCase().includes(query.toLowerCase())
                return matchesFilter && matchesSearch
              })}
              filter={filter}
              setFilter={setFilter}
              onAdd={() => setModal('project')}
              onOpen={openProject}
            />
          )}

          {page === 'Project details' && currentSelectedProject && (
            <ProjectDetails
              project={currentSelectedProject}
              tasks={tasks.filter((task) => task.projectId === currentSelectedProject.id)}
              onBack={() => goToPage('Projects')}
              onAdd={() => {
                setTaskDraft({ ...EMPTY_TASK, project: currentSelectedProject.id })
                setModal('task')
              }}
              onStatus={handleUpdateTaskStatus}
            />
          )}

          {page === 'My tasks' && (
            <Tasks
              tasks={visibleTasks}
              filter={filter}
              setFilter={setFilter}
              onAdd={() => setModal('task')}
              onStatus={handleUpdateTaskStatus}
            />
          )}

          {page === 'Calendar' && (
            <Calendar tasks={tasks} onStatus={handleUpdateTaskStatus} />
          )}

          {page === 'Inbox' && <Inbox onPage={goToPage} />}

          {page === 'Settings' && (
            <Settings user={user} notify={notify} />
          )}
        </div>
      </main>

      {modal === 'task' && (
        <Modal title="Create a task" onClose={() => setModal('')}>
          <form className="modal-form" onSubmit={handleAddTask}>
            <label>
              Task name
              <input
                autoFocus
                value={taskDraft.title}
                onChange={(event) => setTaskDraft({
                  ...taskDraft,
                  title: event.target.value,
                })}
                placeholder="e.g. Prepare project brief"
                required
              />
            </label>

            <label>
              Project
              <select
                value={taskDraft.project}
                onChange={(event) => setTaskDraft({
                  ...taskDraft,
                  project: event.target.value,
                })}
                required
              >
                <option value="">Choose a project</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </label>

            <div className="form-row">
              <label>
                Priority
                <select
                  value={taskDraft.priority}
                  onChange={(event) => setTaskDraft({
                    ...taskDraft,
                    priority: event.target.value,
                  })}
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </label>

              <label>
                Due date
                <input
                  type="date"
                  value={taskDraft.due}
                  onChange={(event) => setTaskDraft({
                    ...taskDraft,
                    due: event.target.value,
                  })}
                />
              </label>
            </div>

            <div className="modal-actions">
              <button type="button" className="secondary-button" onClick={() => setModal('')}>
                Cancel
              </button>
              <button className="primary-button" disabled={loading}>
                {loading ? 'Creating...' : 'Create task'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal === 'project' && (
        <Modal title="Create a project" onClose={() => setModal('')}>
          <form className="modal-form" onSubmit={handleAddProject}>
            <label>
              Project name
              <input
                autoFocus
                value={projectDraft.name}
                onChange={(event) => setProjectDraft({
                  ...projectDraft,
                  name: event.target.value,
                })}
                placeholder="e.g. Website redesign"
                required
              />
            </label>

            <label>
              Description
              <textarea
                rows="3"
                value={projectDraft.description}
                onChange={(event) => setProjectDraft({
                  ...projectDraft,
                  description: event.target.value,
                })}
                placeholder="What is this project about?"
              />
            </label>

            <label>
              Status
              <select
                value={projectDraft.status}
                onChange={(event) => setProjectDraft({
                  ...projectDraft,
                  status: event.target.value,
                })}
              >
                <option value="ACTIVE">In progress</option>
                <option value="COMPLETED">Completed</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </label>

            <div className="modal-actions">
              <button type="button" className="secondary-button" onClick={() => setModal('')}>
                Cancel
              </button>
              <button className="primary-button" disabled={loading}>
                {loading ? 'Creating...' : 'Create project'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {toast && <div className="toast"><span>✓</span>{toast}</div>}
    </div>
  )
}

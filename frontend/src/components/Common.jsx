// Shared presentational components used across Nexus screens.
export function Icon({ children }) { return <span className="icon" aria-hidden="true">{children}</span> }

export function Avatar({ initials='M', tone='' }) { return <span className={'avatar '+tone}>{initials}</span> }

export function Progress({ value }) { return <div className="progress"><span style={{width:value+'%'}} /></div> }

export function Badge({ children, tone='' }) { return <span className={'badge '+tone}>{children}</span> }

export function Modal({ title, onClose, children }) { return <div className="modal-backdrop" onMouseDown={onClose}><section className="modal" onMouseDown={e=>e.stopPropagation()}><div className="modal-head"><h2>{title}</h2><button className="icon-button" onClick={onClose}>×</button></div>{children}</section></div> }

export default function App() {
  const [page,setPage] = useState('Overview')
  const [projects,setProjects] = useState(initialProjects)
  const [tasks,setTasks] = useState(initialTasks)
  const [query,setQuery] = useState('')
  const [filter,setFilter] = useState('All')
  const [modal,setModal] = useState('')
  const [toast,setToast] = useState('')
  const [selectedProject,setSelectedProject] = useState(null)
  const [taskDraft,setTaskDraft] = useState({title:'',project:'Website Redesign',priority:'Medium',due:'2026-12-30'})
  const [projectDraft,setProjectDraft] = useState({name:'',description:'',status:'Planning'})
  const [mobileNav,setMobileNav] = useState(false)
  const done = tasks.filter(t=>t.status==='Done').length
  const active = tasks.filter(t=>t.status!=='Done').length
  const visibleTasks = useMemo(()=>tasks.filter(t=>(filter==='All'||t.status===filter)&& (t.title+' '+t.project).toLowerCase().includes(query.toLowerCase())),[tasks,filter,query])
  const displayProjects = useMemo(()=>projects.map(project=>{
    const projectTasks=tasks.filter(task=>task.project===project.name)
    const completed=projectTasks.filter(task=>task.status==='Done').length
    return {...project,tasks:projectTasks.length,done:completed,progress:projectTasks.length?Math.round(completed/projectTasks.length*100):0}
  }),[projects,tasks])
  const currentSelectedProject = displayProjects.find(project=>project.id===selectedProject?.id) || selectedProject
  const notify = message => { setToast(message); window.setTimeout(()=>setToast(''),2600) }
  const go = name => { setPage(name); setQuery(''); setFilter('All'); setMobileNav(false); setSelectedProject(null) }
  const openProject = project => { setSelectedProject(project); setPage('Project details') }
  const addProject = e => { e.preventDefault(); if(!projectDraft.name.trim())return; const p={...projectDraft,id:'PRJ-'+String(projects.length+1).padStart(2,'0'),color:'violet',progress:0,tasks:0,done:0,due:'Jan 20, 2027',owner:'You'}; setProjects([...projects,p]);setModal('');setProjectDraft({name:'',description:'',status:'Planning'});notify('Project created') }
  const addTask = e => { e.preventDefault(); if(!taskDraft.title.trim())return;setTasks([{...taskDraft,id:'TSK-'+(108+tasks.length),status:'To do',tag:'General',due:new Date(taskDraft.due+'T00:00:00').toLocaleDateString('en-US',{month:'short',day:'2-digit',year:'numeric'})},...tasks]);setModal('');setTaskDraft({title:'',project:'Website Redesign',priority:'Medium',due:'2026-12-30'});notify('Task added to your workspace') }
  const updateStatus = (id,status) => { setTasks(ts=>ts.map(t=>t.id===id?{...t,status}:t)); notify('Task updated') }
  const title = selectedProject && page==='Project details' ? selectedProject.name : page
  const upcoming = tasks.filter(t=>t.status!=='Done').slice(0,4)

  return <div className="app-shell">
    <aside className={'sidebar '+(mobileNav?'sidebar-open':'')}>
      <div className="brand"><span className="brand-mark">n</span><span>nexus</span><span className="brand-beta">BETA</span><button className="mobile-close" onClick={()=>setMobileNav(false)}>×</button></div>
      <button className="workspace-switch"><span className="workspace-avatar">N</span><span className="workspace-copy"><strong>Personal workspace</strong><small>Free plan</small></span><span className="chevron">⌄</span></button>
      <button className="primary-button sidebar-create" onClick={()=>setModal('task')}><span>＋</span> Create new task <kbd>N</kbd></button>
      {navGroups.map(group=><div className="nav-group" key={group.label}><p className="nav-label">{group.label}</p>{group.items.map(([name,icon])=><button key={name} className={'nav-item '+(page===name?'active':'')} onClick={()=>go(name)}><Icon>{icon}</Icon>{name}{name==='Inbox'&&<span className="nav-count">3</span>}</button>)}</div>)}
      <div className="sidebar-bottom"><div className="upgrade-card"><div className="upgrade-icon">✦</div><strong>Make room for big ideas</strong><p>Upgrade your workspace to unlock more possibilities.</p><button onClick={()=>notify('Plans are coming soon')}>Explore plans <span>↗</span></button></div><div className="profile-row"><Avatar/><span><strong>Mani</strong><small>Personal account</small></span><button className="more-button" onClick={()=>go('Settings')}>•••</button></div></div>
    </aside>
    {mobileNav&&<div className="mobile-scrim" onClick={()=>setMobileNav(false)}/>}
    <main className="main-area">
      <header className="topbar"><div className="breadcrumbs"><button className="mobile-menu" onClick={()=>setMobileNav(true)}>☰</button><span>Workspace</span><b>/</b><strong>{title}</strong></div><div className="top-actions"><label className="global-search"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search anything..." /><kbd>⌘ K</kbd></label><button className="icon-button notification" onClick={()=>go('Inbox')}>♧<i/></button><Avatar/></div></header>
      <div className="page-content">
        {page==='Overview'&&<Overview projects={displayProjects} tasks={tasks} done={done} active={active} upcoming={upcoming} onPage={go} onAdd={()=>setModal('task')} onProject={openProject} onStatus={updateStatus}/>}
        {page==='Projects'&&<Projects projects={displayProjects.filter(p=>(filter==='All'||p.status===filter)&&p.name.toLowerCase().includes(query.toLowerCase()))} filter={filter} setFilter={setFilter} onAdd={()=>setModal('project')} onOpen={openProject}/>}
        {page==='Project details'&&currentSelectedProject&&<ProjectDetails project={currentSelectedProject} tasks={tasks.filter(t=>t.project===currentSelectedProject.name)} onBack={()=>go('Projects')} onAdd={()=>{setTaskDraft(d=>({...d,project:selectedProject.name}));setModal('task')}} onStatus={updateStatus}/>}
        {page==='My tasks'&&<Tasks tasks={visibleTasks} filter={filter} setFilter={setFilter} onAdd={()=>setModal('task')} onStatus={updateStatus}/>}
        {page==='Calendar'&&<Calendar tasks={tasks} onStatus={updateStatus}/>}
        {page==='Inbox'&&<Inbox onPage={go}/>}
        {page==='Settings'&&<Settings notify={notify}/>}
      </div>
    </main>
    {modal==='task'&&<Modal title="Create a task" onClose={()=>setModal('')}><form className="modal-form" onSubmit={addTask}><label>Task name<input autoFocus value={taskDraft.title} onChange={e=>setTaskDraft({...taskDraft,title:e.target.value})} placeholder="e.g. Prepare project brief" required/></label><label>Project<select value={taskDraft.project} onChange={e=>setTaskDraft({...taskDraft,project:e.target.value})}>{projects.map(p=><option key={p.id}>{p.name}</option>)}</select></label><div className="form-row"><label>Priority<select value={taskDraft.priority} onChange={e=>setTaskDraft({...taskDraft,priority:e.target.value})}><option>Low</option><option>Medium</option><option>High</option></select></label><label>Due date<input type="date" value={taskDraft.due} onChange={e=>setTaskDraft({...taskDraft,due:e.target.value})}/></label></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setModal('')}>Cancel</button><button className="primary-button">Create task</button></div></form></Modal>}
    {modal==='project'&&<Modal title="Create a project" onClose={()=>setModal('')}><form className="modal-form" onSubmit={addProject}><label>Project name<input autoFocus value={projectDraft.name} onChange={e=>setProjectDraft({...projectDraft,name:e.target.value})} placeholder="e.g. Website redesign" required/></label><label>Description<textarea rows="3" value={projectDraft.description} onChange={e=>setProjectDraft({...projectDraft,description:e.target.value})} placeholder="What is this project about?"/></label><label>Status<select value={projectDraft.status} onChange={e=>setProjectDraft({...projectDraft,status:e.target.value})}><option>Planning</option><option>In progress</option><option>Completed</option></select></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setModal('')}>Cancel</button><button className="primary-button">Create project</button></div></form></Modal>}
    {toast&&<div className="toast"><span>✓</span>{toast}</div>}
  </div>
}

export function PageHeading({eyebrow,title,description,action,actionLabel}) { return <div className="page-heading"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="page-description">{description}</p></div>{action&&<button className="primary-button" onClick={action}>＋ {actionLabel}</button>}</div> }

export function Stat({label,value,note,icon,tone}) { return <div className="stat-card"><div className={'stat-icon '+tone}>{icon}</div><span className="stat-label">{label}</span><strong className="stat-value">{value}</strong><span className="stat-note">{note}</span></div> }

export function Empty({title,text}) { return <div className="empty-state"><span>⌑</span><strong>{title}</strong><p>{text}</p></div> }

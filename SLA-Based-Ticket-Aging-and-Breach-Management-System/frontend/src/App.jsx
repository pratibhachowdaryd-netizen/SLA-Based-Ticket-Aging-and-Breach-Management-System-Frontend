import { useEffect, useMemo, useState } from 'react'
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import {
  Activity, AlertTriangle, ArrowRight, Bell, CheckCircle2, ChevronDown, CircleHelp,
  Clock3, FileText, Gauge, Headset, LayoutDashboard, LogOut, Menu, Plus, RefreshCw,
  Search, Settings, ShieldCheck, Ticket, Users, X
} from 'lucide-react'
import { api, authApi, clearSession, getUser, setSession } from './api'

const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH']
const STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED']
const nice = value => (value || '').replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase())
const date = value => value ? new Date(value).toLocaleString() : '—'
const elapsed = value => {
  if (!value) return '—'
  const mins = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000))
  const days = Math.floor(mins / 1440), hours = Math.floor((mins % 1440) / 60), m = mins % 60
  return days ? `${days}d ${hours}h` : `${hours}h ${m}m`
}
function Badge({ children, tone = 'neutral' }) { return <span className={`badge ${tone}`}>{children}</span> }
function Loading() { return <div className="loading"><span className="spinner"/> Loading your workspace…</div> }
function ErrorMessage({ message, onClose }) { return message ? <div className="alert error"><AlertTriangle size={17}/><span>{message}</span>{onClose && <button className="icon-btn" onClick={onClose}><X size={16}/></button>}</div> : null }
function Empty({ title = 'Nothing here yet', detail = 'New records will appear here when available.' }) {
  return <div className="empty"><div className="empty-icon"><FileText size={22}/></div><b>{title}</b><span>{detail}</span></div>
}
function AuthPage({ onAuthSuccess }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [busy, setBusy] = useState(false), [error, setError] = useState('')
  const navigate = useNavigate()
  const change = e => setForm({ ...form, [e.target.name]: e.target.value })
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('')
    try {
      const result = mode === 'login'
        ? await authApi.login({ email: form.email, password: form.password })
        : await authApi.register({ name: form.name, email: form.email, password: form.password })
      setSession(result); onAuthSuccess(getUser()); navigate('/dashboard')
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }
  return <div className="auth-shell">
    <section className="auth-art">
      <div className="brand brand-light"><span className="brand-mark"><ShieldCheck size={22}/></span><span>SLA-Based Ticket Aging and Breach Management System</span></div>
      <div className="art-copy"><div className="eyebrow">SERVICE OPERATIONS PLATFORM</div><h1>Every ticket.<br/>Every deadline.<br/><em>Under control.</em></h1><p>One workspace to manage requests, monitor service commitments and stay ahead of SLA breaches.</p></div>
      <div className="art-footer"><span><Activity size={15}/> SLA visibility in real time</span><span>FSD-48 PROJECT</span></div>
    </section>
    <section className="auth-panel">
      <div className="auth-mobile-brand"><span className="brand-mark"><ShieldCheck size={20}/></span> SLA-Based Ticket Aging and Breach Management System</div>
      <div className="auth-card">
        <div className="eyebrow dark">{mode === 'login' ? 'WELCOME BACK' : 'GET STARTED'}</div>
        <h2>{mode === 'login' ? 'Sign in to your account' : 'Create your requester account'}</h2>
        <p className="muted">{mode === 'login' ? 'Enter your details to access your workspace.' : 'Public registration creates a REQUESTER account.'}</p>
        <ErrorMessage message={error}/>
        <form onSubmit={submit} className="form-stack">
          {mode === 'register' && <label>Full name<input name="name" value={form.name} onChange={change} placeholder="Your name" required maxLength="80"/></label>}
          <label>Email address<input name="email" type="email" value={form.email} onChange={change} placeholder="name@example.com" required/></label>
          <label>Password<input name="password" type="password" value={form.password} onChange={change} placeholder="At least 8 characters" required minLength="8"/></label>
          <button className="btn primary full" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight size={17}/></button>
        </form>
        <div className="auth-switch">{mode === 'login' ? "Don't have an account?" : 'Already registered?'} <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}>{mode === 'login' ? 'Create account' : 'Sign in'}</button></div>
        <div className="auth-note"><ShieldCheck size={16}/> Secure access protected by JWT authentication</div>
      </div>
    </section>
  </div>
}
function App() {
  const [user, setUser] = useState(getUser())
  const navigate = useNavigate()
  function logout() { clearSession(); setUser(null); navigate('/login') }
  useEffect(() => {
    const sync = () => setUser(getUser())
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  return <Routes>
    <Route path="/login" element={user ? <Navigate to="/dashboard" replace/> : <AuthPage onAuthSuccess={setUser}/>}/>
    <Route path="/register" element={<Navigate to="/login" replace/>}/>
    <Route path="/dashboard" element={user ? <Dashboard user={user} onLogout={logout}/> : <Navigate to="/login" replace/>}/>
    <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} replace/>}/>
  </Routes>
}
function Dashboard({ user, onLogout }) {
  const [section, setSection] = useState('overview')
  const [tickets, setTickets] = useState([]), [report, setReport] = useState(null)
  const [rules, setRules] = useState([]), [agents, setAgents] = useState([])
  const [breaches, setBreaches] = useState([])
  const [busy, setBusy] = useState(true), [error, setError] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const role = user.role
  const nav = role === 'ADMIN'
    ? [{id:'overview',label:'Overview',icon:LayoutDashboard},{id:'tickets',label:'All tickets',icon:Ticket},{id:'agents',label:'Agents',icon:Users},{id:'sla',label:'SLA configuration',icon:Settings},{id:'reports',label:'Breach reports',icon:Activity}]
    : role === 'AGENT'
      ? [{id:'overview',label:'Overview',icon:LayoutDashboard},{id:'tickets',label:'Assigned tickets',icon:Ticket}]
      : [{id:'overview',label:'Overview',icon:LayoutDashboard},{id:'tickets',label:'My tickets',icon:Ticket}]
  async function load() {
    setBusy(true); setError('')
    try {
      if (role === 'REQUESTER') setTickets(await api('/api/tickets/mine'))
      if (role === 'AGENT') setTickets(await api('/api/tickets/assigned'))
      if (role === 'ADMIN') {
        const [t, r, a, b, s] = await Promise.all([
          api('/api/tickets'), api('/api/admin/report'), api('/api/admin/agents'),
          api('/api/admin/breaches'), api('/api/admin/sla-rules')
        ])
        setTickets(t); setReport(r); setAgents(a); setBreaches(b); setRules(s)
      }
    } catch (e) { setError(e.message) } finally { setBusy(false) }
  }
  useEffect(() => { load() }, [role])
  const stats = useMemo(() => ({
    total: tickets.length,
    open: tickets.filter(t => t.status === 'OPEN').length,
    progress: tickets.filter(t => t.status === 'IN_PROGRESS').length,
    resolved: tickets.filter(t => t.status === 'RESOLVED').length,
    breached: tickets.filter(t => t.breached).length
  }), [tickets])
  const heading = nav.find(n => n.id === section)?.label || 'Overview'
  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
      <div className="brand"><span className="brand-mark"><ShieldCheck size={21}/></span><span>SLA-Based Ticket Aging and Breach Management System</span><small> SLA</small><button className="mobile-close icon-btn" onClick={() => setMobileOpen(false)}><X/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <div className="workspace-card"><div className="workspace-avatar">{user.name?.[0]?.toUpperCase() || 'P'}</div><div><b>{user.name}</b><span>{nice(role)}</span></div><ChevronDown size={15}/></div>
      <div className="nav-label">MENU</div>
      <nav>{nav.map(item => <button key={item.id} className={`nav-item ${section === item.id ? 'active' : ''}`} onClick={() => { setSection(item.id); setMobileOpen(false) }}><item.icon size={18}/>{item.label}{item.id === 'reports' && stats.breached > 0 && <span className="nav-count">{stats.breached}</span>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><CircleHelp size={18}/><b>Need a hand?</b><span>Contact your system administrator for access support.</span></div><button className="nav-item logout" onClick={onLogout}><LogOut size={18}/> Sign out</button><div className="sidebar-version">PULSEDESK · FSD-48</div></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><button className="icon-btn menu-toggle" onClick={() => setMobileOpen(true)}><Menu/></button><div className="breadcrumbs">Workspace <span>/</span> <b>{heading}</b></div><div className="top-actions"><span className="role-pill">{nice(role)}</span><button className="icon-btn" title="Refresh data" onClick={load}><RefreshCw size={17}/></button><div className="top-avatar">{user.name?.[0]?.toUpperCase()}</div></div></header>
      <div className="page-content">
        <div className="page-heading"><div><div className="eyebrow dark">{role} WORKSPACE</div><h1>{section === 'overview' ? `Good day, ${user.name?.split(' ')[0] || 'there'}` : heading}</h1><p>{section === 'overview' ? 'Here is what is happening with your service tickets.' : pageDescription(section, role)}</p></div>{role === 'REQUESTER' && <button className="btn primary" onClick={() => setSection('tickets')}><Plus size={17}/> View my tickets</button>}</div>
        <ErrorMessage message={error} onClose={() => setError('')}/>
        {busy ? <Loading/> : <>{section === 'overview' && <Overview role={role} stats={stats} report={report} tickets={tickets} setSection={setSection}/>}
          {section === 'tickets' && <TicketPage role={role} tickets={tickets} agents={agents} refresh={load}/>}
          {section === 'agents' && role === 'ADMIN' && <AgentsPage agents={agents} refresh={load}/>}
          {section === 'sla' && role === 'ADMIN' && <SlaPage rules={rules} refresh={load}/>}
          {section === 'reports' && role === 'ADMIN' && <ReportsPage report={report} breaches={breaches}/>}
        </>}</div>
    </main>
  </div>
}
function pageDescription(section, role) {
  return ({tickets: role === 'REQUESTER' ? 'Track the status and service-level timers for tickets you submitted.' : role === 'AGENT' ? 'Review your assigned work and update ticket progress.' : 'Review, assign and monitor every ticket in the system.', agents:'Create and manage agent access for your support team.', sla:'Set response and resolution targets for each ticket priority.', reports:'Monitor SLA compliance and tickets with permanent breach records.'})[section] || ''
}
function Overview({ role, stats, report, tickets, setSection }) {
  const cards = role === 'ADMIN'
    ? [{label:'Total tickets',value:report?.totalTickets ?? stats.total,icon:Ticket,tone:'blue'},{label:'Open tickets',value:report?.openTickets ?? stats.open,icon:Clock3,tone:'amber'},{label:'Resolved',value:report?.resolvedTickets ?? stats.resolved,icon:CheckCircle2,tone:'green'},{label:'SLA breached',value:report?.breachedTickets ?? stats.breached,icon:AlertTriangle,tone:'red'}]
    : [{label:'Total tickets',value:stats.total,icon:Ticket,tone:'blue'},{label:'Open',value:stats.open,icon:Clock3,tone:'amber'},{label:'In progress',value:stats.progress,icon:Activity,tone:'purple'},{label:'Breached',value:stats.breached,icon:AlertTriangle,tone:'red'}]
  return <><div className="stat-grid">{cards.map(c => <div className="stat-card" key={c.label}><div className={`stat-icon ${c.tone}`}><c.icon size={19}/></div><span>{c.label}</span><strong>{c.value}</strong><small>{c.label === 'SLA breached' || c.label === 'Breached' ? 'Requires attention' : 'Current records'}</small></div>)}</div>
    <div className="section-row"><div><h3>Recent tickets</h3><p>Your latest ticket activity</p></div><button className="text-btn" onClick={() => setSection('tickets')}>View all <ArrowRight size={15}/></button></div>
    <TicketTable tickets={[...tickets].sort((a,b) => new Date(b.createdAt)-new Date(a.createdAt)).slice(0,5)} compact/>
    {role === 'ADMIN' && <div className="insight-grid"><div className="panel"><div className="panel-title"><Gauge size={18}/> SLA compliance</div><div className="compliance-number">{report?.withinSlaTickets ?? 0}<span> tickets within SLA</span></div><p className="muted">Based on the latest backend report.</p></div><div className="panel"><div className="panel-title"><AlertTriangle size={18}/> Breach monitoring</div><div className="compliance-number">{report?.breachedTickets ?? 0}<span> permanent breaches</span></div><button className="text-btn" onClick={() => setSection('reports')}>Open breach report <ArrowRight size={15}/></button></div></div>}
  </>
}
function TicketPage({ role, tickets, agents, refresh }) {
  const [query,setQuery] = useState(''), [priority,setPriority] = useState('ALL')
  const [showCreate,setShowCreate] = useState(false), [selected,setSelected] = useState(null)
  const filtered = tickets.filter(t => `${t.title} ${t.description} ${t.id}`.toLowerCase().includes(query.toLowerCase()) && (priority === 'ALL' || t.priority === priority))
  return <><div className="toolbar"><div className="searchbox"><Search size={17}/><input placeholder="Search tickets…" value={query} onChange={e=>setQuery(e.target.value)}/></div><select value={priority} onChange={e=>setPriority(e.target.value)}><option value="ALL">All priorities</option>{PRIORITIES.map(p=><option key={p}>{p}</option>)}</select>{role === 'REQUESTER' && <button className="btn primary" onClick={()=>setShowCreate(true)}><Plus size={17}/> Create ticket</button>}</div>
    <TicketTable tickets={filtered} onSelect={setSelected}/>
    {showCreate && <CreateTicketModal onClose={()=>setShowCreate(false)} onDone={refresh}/>}
    {selected && <TicketDetailModal ticket={selected} role={role} agents={agents} onClose={()=>setSelected(null)} onDone={async()=>{setSelected(null);await refresh()}}/>}
  </>
}
function TicketTable({ tickets, onSelect, compact=false }) {
  if (!tickets.length) return <div className="panel"><Empty title="No tickets found" detail="Try changing your filters or create a new ticket."/></div>
  return <div className="table-wrap"><table><thead><tr><th>Ticket</th><th>Priority</th><th>Status</th><th>Age</th><th>SLA</th><th>Created</th>{onSelect && <th></th>}</tr></thead><tbody>{tickets.map(t=><tr key={t.id} onClick={()=>onSelect?.(t)} className={onSelect?'clickable':''}><td><div className="ticket-cell"><b>{t.title}</b><span>#{String(t.id).slice(-7)} · {t.description}</span></div></td><td><Badge tone={t.priority?.toLowerCase()}>{nice(t.priority)}</Badge></td><td><Badge tone={t.status === 'RESOLVED'?'green':t.status==='IN_PROGRESS'?'blue':'amber'}>{nice(t.status)}</Badge></td><td className="nowrap">{elapsed(t.createdAt)}</td><td>{t.breached?<Badge tone="red">Breached</Badge>:<Badge tone="green">Within SLA</Badge>}</td><td className="nowrap">{date(t.createdAt)}</td>{onSelect && <td><ArrowRight size={16} className="muted-icon"/></td>}</tr>)}</tbody></table></div>
}
function Modal({ title, subtitle, onClose, children }) {
  return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><div className="modal"><div className="modal-head"><div><h2>{title}</h2>{subtitle&&<p>{subtitle}</p>}</div><button className="icon-btn" onClick={onClose}><X/></button></div>{children}</div></div>
}
function CreateTicketModal({ onClose, onDone }) {
  const [form,setForm]=useState({title:'',description:'',priority:'MEDIUM'}), [error,setError]=useState(''), [busy,setBusy]=useState(false)
  async function submit(e){e.preventDefault();setBusy(true);setError('');try{await api('/api/tickets',{method:'POST',body:JSON.stringify(form)});onClose();await onDone()}catch(err){setError(err.message)}finally{setBusy(false)}}
  return <Modal title="Create a support ticket" subtitle="Describe the issue and choose its priority." onClose={onClose}><form className="form-stack modal-form" onSubmit={submit}><ErrorMessage message={error}/><label>Ticket title<input required maxLength="150" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Briefly describe the issue"/></label><label>Description<textarea required maxLength="5000" rows="4" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Add details that will help the support team…"/></label><label>Priority<select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}>{PRIORITIES.map(p=><option key={p}>{p}</option>)}</select></label><div className="modal-actions"><button type="button" className="btn secondary" onClick={onClose}>Cancel</button><button className="btn primary" disabled={busy}>{busy?'Submitting…':'Submit ticket'}</button></div></form></Modal>
}
function TicketDetailModal({ ticket, role, agents, onClose, onDone }) {
  const [status,setStatus]=useState(ticket.status), [responseMessage,setResponseMessage]=useState(''), [agentId,setAgentId]=useState(ticket.assignedAgentId||''), [error,setError]=useState(''), [busy,setBusy]=useState(false)
  async function update(e){e.preventDefault();setBusy(true);setError('');try{if(role==='AGENT') await api(`/api/tickets/${ticket.id}/status`,{method:'PATCH',body:JSON.stringify({status,responseMessage})});else if(role==='ADMIN') await api(`/api/tickets/${ticket.id}/assign`,{method:'PATCH',body:JSON.stringify({agentId})});await onDone()}catch(err){setError(err.message)}finally{setBusy(false)}}
  return <Modal title={ticket.title} subtitle={`Ticket #${ticket.id}`} onClose={onClose}><div className="detail-grid"><div><span>Priority</span><Badge tone={ticket.priority?.toLowerCase()}>{nice(ticket.priority)}</Badge></div><div><span>Status</span><Badge>{nice(ticket.status)}</Badge></div><div><span>Created</span><b>{date(ticket.createdAt)}</b></div><div><span>Ticket age</span><b>{elapsed(ticket.createdAt)}</b></div><div><span>Response limit</span><b>{ticket.responseLimitMinutes} min</b></div><div><span>Resolution limit</span><b>{ticket.resolutionLimitMinutes} min</b></div></div><div className="detail-description"><b>Description</b><p>{ticket.description}</p></div>{ticket.breached&&<div className="alert error"><AlertTriangle size={17}/><span>Permanent SLA breach{ticket.breachReason?`: ${ticket.breachReason}`:''}. This record remains breached even after resolution.</span></div>}{role!=='REQUESTER'&&<form className="form-stack modal-form" onSubmit={update}><ErrorMessage message={error}/>{role==='AGENT'?<><label>Update status<select value={status} onChange={e=>setStatus(e.target.value)}>{STATUSES.map(s=><option key={s}>{s}</option>)}</select></label><label>Response message<textarea rows="3" value={responseMessage} onChange={e=>setResponseMessage(e.target.value)} placeholder="Add an update for the requester…"/></label></>:<label>Assign to agent<select required value={agentId} onChange={e=>setAgentId(e.target.value)}><option value="">Select agent</option>{agents.map(a=><option key={a.id} value={a.id}>{a.name} ({a.email})</option>)}</select></label>}<div className="modal-actions"><button type="button" className="btn secondary" onClick={onClose}>Close</button><button className="btn primary" disabled={busy}>{busy?'Saving…':role==='AGENT'?'Update ticket':'Assign ticket'}</button></div></form>}</Modal>
}

function AgentsPage({ agents, refresh }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    temporaryPassword: ''
  })

  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')

    try {
      await api('/api/admin/agents', {
        method: 'POST',
        body: JSON.stringify(form)
      })

      setForm({
        name: '',
        email: '',
        temporaryPassword: ''
      })

      setShow(false)
      await refresh()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="toolbar">
        <div className="toolbar-note">
          <Users size={18} />
          {agents.length} registered agents
        </div>

        <button
          className="btn primary"
          onClick={() => setShow(true)}
        >
          <Plus size={17} /> Create agent
        </button>
      </div>

      <div className="panel">
        <div className="panel-title">Support agents</div>

        {agents.length ? (
          <div className="agent-list">
            {agents.map(a => (
              <div className="agent-row" key={a.id}>
                <div className="agent-avatar">
                  {a.name?.[0]?.toUpperCase()}
                </div>

                <div>
                  <b>{a.name}</b>
                  <span>{a.email}</span>
                </div>

                <Badge tone="blue">AGENT</Badge>
              </div>
            ))}
          </div>
        ) : (
          <Empty
            title="No agents yet"
            detail="Create an agent account to assign tickets."
          />
        )}
      </div>

      {show && (
        <Modal
          title="Create agent account"
          subtitle="Agent accounts are provisioned by an administrator."
          onClose={() => setShow(false)}
        >
          <form
            className="form-stack modal-form"
            onSubmit={submit}
          >
            <ErrorMessage message={error} />

            <label>
              Full name
              <input
                required
                value={form.name}
                onChange={e =>
                  setForm({ ...form, name: e.target.value })
                }
              />
            </label>

            <label>
              Email
              <input
                type="email"
                required
                value={form.email}
                onChange={e =>
                  setForm({ ...form, email: e.target.value })
                }
              />
            </label>

            <label>
              Temporary password
              <input
                type="password"
                minLength="8"
                required
                value={form.temporaryPassword}
                onChange={e =>
                  setForm({
                    ...form,
                    temporaryPassword: e.target.value
                  })
                }
              />
            </label>

            <div className="modal-actions">
              <button
                type="button"
                className="btn secondary"
                onClick={() => setShow(false)}
              >
                Cancel
              </button>

              <button
                className="btn primary"
                disabled={busy}
              >
                {busy ? 'Creating…' : 'Create agent'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}
export default App;
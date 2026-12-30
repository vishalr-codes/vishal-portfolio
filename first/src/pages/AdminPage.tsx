import { useCallback, useEffect, useState } from 'react'
import { ExternalLink, LogOut, Plus, RefreshCw, Shield, Trash2, Upload } from 'lucide-react'
import { apiFetch } from '../lib/api'
import { useSeo } from '../lib/seo'
import { Breadcrumbs, PageLoader } from '../components/UI'
import { useToast } from '../context/useToast'

type Tab = 'overview' | 'certificates' | 'projects' | 'skills' | 'education' | 'internships' | 'achievements' | 'journey' | 'profile' | 'media' | 'messages' | 'settings'
type Row = Record<string, unknown>

type Field = {
  key: string
  label: string
  kind?: 'text' | 'textarea' | 'list' | 'select' | 'number' | 'checkbox' | 'url'
  options?: string[]
  placeholder?: string
}

interface ResourceConfig {
  tab: Tab
  label: string
  fields: Field[]
}

const RESOURCE_CONFIGS: ResourceConfig[] = [
  {
    tab: 'certificates', label: 'Certificates',
    fields: [
      { key: 'title', label: 'Title' },
      { key: 'issuer', label: 'Issuer' },
      { key: 'category', label: 'Category', kind: 'select', options: ['AI and Machine Learning', 'Cloud Computing', 'Database', 'Cybersecurity', 'Data Analytics', 'Programming', 'Professional Development'] },
      { key: 'issueDate', label: 'Issue date (YYYY-MM-DD)' },
      { key: 'credentialId', label: 'Credential ID' },
      { key: 'credentialUrl', label: 'Issuer verification URL', kind: 'url' },
      { key: 'skills', label: 'Skills (one per line)', kind: 'list' },
      { key: 'description', label: 'Notes', kind: 'textarea' },
      { key: 'fileUrl', label: 'Document URL' },
      { key: 'fileName', label: 'Document filename' },
      { key: 'fileType', label: 'MIME type' },
      { key: 'fileSize', label: 'Size (bytes)', kind: 'number' },
      { key: 'featured', label: 'Featured', kind: 'checkbox' },
      { key: 'status', label: 'Status', kind: 'select', options: ['published', 'draft'] },
      { key: 'sortOrder', label: 'Sort order', kind: 'number' },
    ],
  },
  {
    tab: 'projects', label: 'Projects',
    fields: [
      { key: 'title', label: 'Title' },
      { key: 'slug', label: 'Slug (auto-generated if blank)' },
      { key: 'category', label: 'Category' },
      { key: 'summary', label: 'Summary', kind: 'textarea' },
      { key: 'problem', label: 'Problem', kind: 'textarea' },
      { key: 'solution', label: 'Solution', kind: 'textarea' },
      { key: 'features', label: 'Features (one per line)', kind: 'list' },
      { key: 'stack', label: 'Stack (one per line)', kind: 'list' },
      { key: 'architecture', label: 'Architecture modules (one per line)', kind: 'list' },
      { key: 'challenges', label: 'Challenges', kind: 'textarea' },
      { key: 'learnings', label: 'Learnings / honest scope', kind: 'textarea' },
      { key: 'githubUrl', label: 'GitHub URL', kind: 'url' },
      { key: 'demoUrl', label: 'Demo URL', kind: 'url' },
      { key: 'accent', label: 'Accent hex' },
      { key: 'visual', label: '3D visual key' },
      { key: 'featured', label: 'Featured', kind: 'checkbox' },
      { key: 'status', label: 'Status', kind: 'select', options: ['published', 'draft'] },
      { key: 'sortOrder', label: 'Sort order', kind: 'number' },
    ],
  },
  {
    tab: 'skills', label: 'Skills',
    fields: [
      { key: 'name', label: 'Name' },
      { key: 'category', label: 'Category' },
      { key: 'level', label: 'Proficiency level', kind: 'select', options: ['Practiced', 'Working knowledge', 'Exploring'] },
      { key: 'description', label: 'Description', kind: 'textarea' },
      { key: 'relatedProjects', label: 'Related project slugs (one per line)', kind: 'list' },
      { key: 'status', label: 'Status', kind: 'select', options: ['published', 'draft'] },
      { key: 'sortOrder', label: 'Sort order', kind: 'number' },
    ],
  },
  {
    tab: 'education', label: 'Education',
    fields: [
      { key: 'type', label: 'Type' },
      { key: 'title', label: 'Title' },
      { key: 'organization', label: 'Organization' },
      { key: 'period', label: 'Period' },
      { key: 'description', label: 'Description', kind: 'textarea' },
      { key: 'technologies', label: 'Technologies (one per line)', kind: 'list' },
      { key: 'responsibilities', label: 'Responsibilities (one per line)', kind: 'list' },
      { key: 'skills', label: 'Skills (one per line)', kind: 'list' },
      { key: 'mediaUrl', label: 'Media URL' },
      { key: 'status', label: 'Status', kind: 'select', options: ['published', 'draft'] },
      { key: 'sortOrder', label: 'Sort order', kind: 'number' },
    ],
  },
  {
    tab: 'internships', label: 'Internships',
    fields: [
      { key: 'type', label: 'Type' },
      { key: 'title', label: 'Title' },
      { key: 'organization', label: 'Organization' },
      { key: 'location', label: 'Location' },
      { key: 'period', label: 'Period' },
      { key: 'description', label: 'Description', kind: 'textarea' },
      { key: 'responsibilities', label: 'Responsibilities (one per line)', kind: 'list' },
      { key: 'skills', label: 'Skills (one per line)', kind: 'list' },
      { key: 'mediaUrl', label: 'Media URL' },
      { key: 'status', label: 'Status', kind: 'select', options: ['published', 'draft'] },
      { key: 'sortOrder', label: 'Sort order', kind: 'number' },
    ],
  },
  {
    tab: 'achievements', label: 'Achievements',
    fields: [
      { key: 'title', label: 'Title' },
      { key: 'category', label: 'Category' },
      { key: 'date', label: 'Date' },
      { key: 'issuer', label: 'Issuer' },
      { key: 'description', label: 'Description', kind: 'textarea' },
      { key: 'link', label: 'Evidence link' },
      { key: 'featured', label: 'Featured', kind: 'checkbox' },
      { key: 'status', label: 'Status', kind: 'select', options: ['published', 'draft'] },
      { key: 'sortOrder', label: 'Sort order', kind: 'number' },
    ],
  },
  {
    tab: 'journey', label: 'Journey',
    fields: [
      { key: 'label', label: 'Chapter label' },
      { key: 'title', label: 'Title' },
      { key: 'description', label: 'Description', kind: 'textarea' },
      { key: 'period', label: 'Period' },
      { key: 'status', label: 'Status', kind: 'select', options: ['published', 'draft'] },
      { key: 'sortOrder', label: 'Sort order', kind: 'number' },
    ],
  },
]

const TABS: Array<{ id: Tab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  ...RESOURCE_CONFIGS.map((c) => ({ id: c.tab, label: c.label })),
  { id: 'profile', label: 'Profile' },
  { id: 'media', label: 'Media Library' },
  { id: 'messages', label: 'Messages' },
  { id: 'settings', label: 'Settings' },
]

const emptyForm = () => {
  const obj: Row = {}
  for (const cfg of RESOURCE_CONFIGS) for (const f of cfg.fields) obj[f.key] = f.kind === 'checkbox' ? false : ''
  obj.status = 'published'
  obj.sortOrder = 0
  return obj
}

const toFormState = (item: Row): Row => {
  const out: Row = { ...item }
  for (const key of Object.keys(out)) {
    if (Array.isArray(out[key])) out[key] = (out[key] as unknown[]).join('\n')
  }
  return out
}

const fromFormState = (form: Row, fields: Field[]): Row => {
  const out: Row = {}
  for (const f of fields) {
    if (!(f.key in form)) continue
    const value = form[f.key]
    if (f.kind === 'list') out[f.key] = String(value || '').split('\n').map((s) => s.trim()).filter(Boolean)
    else if (f.kind === 'checkbox') out[f.key] = Boolean(value)
    else if (f.kind === 'number') out[f.key] = Number(value) || 0
    else out[f.key] = String(value ?? '')
  }
  return out
}

export default function AdminPage() {
  useSeo('Private Admin', 'Private content management system for the portfolio.', '/admin')
  const { notify } = useToast()
  const [admin, setAdmin] = useState<Row | null | undefined>(undefined)
  const [tab, setTab] = useState<Tab>('overview')
  const [overview, setOverview] = useState<Row | null>(null)
  const [items, setItems] = useState<Row[]>([])
  const [loading, setLoading] = useState(false)
  const [editing, setEditing] = useState<Row | null>(null)
  const [form, setForm] = useState<Row>(emptyForm())
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [profile, setProfile] = useState<Row | null>(null)
  const [settingsText, setSettingsText] = useState('')
  const [media, setMedia] = useState<Row[]>([])
  const [messages, setMessages] = useState<Row[]>([])
  const [login, setLogin] = useState({ email: '', password: '' })
  const [loginError, setLoginError] = useState('')

  const config = RESOURCE_CONFIGS.find((c) => c.tab === tab)

  const loadTab = useCallback(async (target: Tab) => {
    setLoading(true)
    setEditing(null)
    try {
      if (target === 'overview') setOverview(await apiFetch<Row>('/admin/overview'))
      else if (target === 'profile') setProfile((await apiFetch<{ item: Row }>('/admin/profile')).item)
      else if (target === 'settings') {
        const res = await apiFetch<{ settings: Row }>('/admin/settings')
        setSettingsText(JSON.stringify(res.settings, null, 2))
      } else if (target === 'media') setMedia((await apiFetch<{ items: Row[] }>('/admin/media')).items)
      else if (target === 'messages') setMessages((await apiFetch<{ items: Row[] }>('/admin/messages')).items)
      else setItems((await apiFetch<{ items: Row[] }>(`/admin/${target}`)).items)
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to load admin data.', 'error')
    } finally {
      setLoading(false)
    }
  }, [notify])

  useEffect(() => {
    apiFetch<{ admin: Row | null }>('/admin/me').then((r) => setAdmin(r.admin)).catch(() => setAdmin(null))
  }, [])

  useEffect(() => {
    if (!admin) return
    let cancelled = false
    void Promise.resolve().then(() => { if (!cancelled) void loadTab(tab) })
    return () => { cancelled = true }
  }, [admin, tab, loadTab])

  const doLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginError('')
    try {
      const res = await apiFetch<{ admin: Row }>('/admin/login', { method: 'POST', body: JSON.stringify(login) })
      setAdmin(res.admin)
      setLogin({ email: '', password: '' })
      notify('Signed in to the private CMS.')
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Login failed.')
    }
  }

  const doLogout = async () => {
    await apiFetch('/admin/logout', { method: 'POST' })
    setAdmin(null)
    setOverview(null)
    setItems([])
    notify('Signed out.')
  }

  const saveItem = async (e: React.FormEvent) => {
    if (!config) return
    e.preventDefault()
    setSaving(true)
    try {
      const payload = fromFormState(form, config.fields)
      if (editing?.id) await apiFetch(`/admin/${tab}/${editing.id}`, { method: 'PUT', body: JSON.stringify(payload) })
      else await apiFetch(`/admin/${tab}`, { method: 'POST', body: JSON.stringify(payload) })
      notify(editing?.id ? 'Record updated.' : 'Record created.')
      setEditing(null)
      setForm(emptyForm())
      await loadTab(tab)
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save record.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const deleteItem = async (id: unknown) => {
    if (!window.confirm('Delete this record permanently?')) return
    try {
      await apiFetch(`/admin/${tab}/${id}`, { method: 'DELETE' })
      notify('Record deleted.')
      await loadTab(tab)
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed.', 'error')
    }
  }

  const uploadFile = async (e: React.ChangeEvent<HTMLInputElement>, kind: 'certificate' | 'media') => {
    const file = e.target.files?.[0]
    if (!file) return
    const body = new FormData()
    body.append('file', file)
    setUploading(true)
    try {
      const res = await apiFetch<{ file: { url: string; originalName: string; mime: string; size: number } }>(
        kind === 'certificate' ? '/admin/upload' : '/admin/upload/media',
        { method: 'POST', body },
      )
      if (kind === 'certificate' && tab === 'certificates') {
        setForm((f) => ({
          ...f,
          title: f.title || file.name.replace(/\.[^.]+$/, ''),
          fileUrl: res.file.url,
          fileName: res.file.originalName,
          fileType: res.file.mime,
          fileSize: res.file.size,
        }))
        notify('Certificate file uploaded — complete the metadata and save.')
      } else {
        notify('Media uploaded to the library.')
        await loadTab('media')
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed.', 'error')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!profile) return
    try {
      const payload = { ...profile }
      payload.roles = Array.isArray(payload.roles)
        ? payload.roles
        : String(payload.roles || '').split('\n').map((s: string) => s.trim()).filter(Boolean)
      payload.interests = Array.isArray(payload.interests)
        ? payload.interests
        : String(payload.interests || '').split('\n').map((s: string) => s.trim()).filter(Boolean)
      const res = await apiFetch<{ item: Row }>('/admin/profile', { method: 'PUT', body: JSON.stringify(payload) })
      setProfile(res.item)
      notify('Profile updated.')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save profile.', 'error')
    }
  }

  const saveSettings = async () => {
    try {
      const parsed = JSON.parse(settingsText)
      await apiFetch('/admin/settings', { method: 'PUT', body: JSON.stringify(parsed) })
      notify('Settings updated.')
    } catch {
      notify('Settings must be valid JSON.', 'error')
    }
  }

  if (admin === undefined) return <div className="container page-shell"><PageLoader label="Checking admin session" /></div>

  if (!admin) {
    return (
      <div className="container page-shell">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Private Admin' }]} />
        <form className="panel login-card" onSubmit={doLogin}>
          <span className="eyebrow"><span className="dot" /> Private access</span>
          <h1 className="display-md" style={{ marginTop: '1rem' }}>Content management.</h1>
          <p className="body-copy" style={{ marginTop: '0.6rem', fontSize: '0.9rem' }}>Sign in with the administrator credentials configured on the server.</p>
          <div style={{ display: 'grid', gap: '1rem', marginTop: '1.75rem' }}>
            <div className="field"><label htmlFor="admin-email">Email</label><input id="admin-email" type="email" required value={login.email} onChange={(e) => setLogin({ ...login, email: e.target.value })} autoComplete="username" /></div>
            <div className="field"><label htmlFor="admin-password">Password</label><input id="admin-password" type="password" required value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} autoComplete="current-password" /></div>
            {loginError && <div className="form-error" role="alert">{loginError}</div>}
            <button className="btn btn-primary" type="submit" disabled={!login.email || !login.password}><Shield size={15} /> Sign in</button>
          </div>
        </form>
      </div>
    )
  }

  return (
    <div className="container page-shell">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Private Admin' }]} />
      <header className="page-masthead" style={{ marginBottom: '2rem' }}>
        <span className="eyebrow"><span className="dot" /> Private CMS · {String(admin.email)}</span>
        <h1 className="display-md" style={{ marginTop: '0.8rem' }}>Content control room.</h1>
      </header>

      <div className="admin-layout">
        <aside className="admin-sidebar" aria-label="Admin sections">
          {TABS.map((t) => (
            <button key={t.id} type="button" className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}>{t.label}</button>
          ))}
          <hr className="rule" style={{ margin: '0.75rem 0' }} />
          <button type="button" onClick={doLogout}><LogOut size={14} /> Sign out</button>
        </aside>

        <div className="admin-main">
          <div className="admin-head">
            <h2 className="display-md" style={{ fontSize: '2rem' }}>{TABS.find((t) => t.id === tab)?.label}</h2>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="icon-btn" type="button" aria-label="Refresh" onClick={() => void loadTab(tab)}><RefreshCw size={15} /></button>
              {config && <button className="btn btn-primary btn-sm" type="button" onClick={() => { setEditing(null); setForm(emptyForm()); }}><Plus size={14} /> New</button>}
            </div>
          </div>

          {loading && <PageLoader label="Loading records" />}

          {!loading && tab === 'overview' && overview && (
            <>
              <div className="stat-strip" style={{ marginBottom: '2rem' }}>
                {Object.entries(overview.counts as Record<string, number>).map(([key, value]) => (
                  <div className="stat-cell" key={key}><strong>{value}</strong><span>{key.replace(/([A-Z])/g, ' $1')}</span></div>
                ))}
              </div>
              <h3 className="mono-label" style={{ marginBottom: '0.75rem' }}>Recent contact messages</h3>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>Name</th><th>Email</th><th>Subject</th><th>Received</th></tr></thead>
                  <tbody>
                    {(overview.recentMessages as Row[]).length === 0 ? (
                      <tr><td colSpan={4}>No messages yet.</td></tr>
                    ) : (overview.recentMessages as Row[]).map((m) => (
                      <tr key={String(m.id)}><td>{String(m.name)}</td><td>{String(m.email)}</td><td>{String(m.subject)}</td><td>{String(m.created_at)}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {!loading && config && (
            <>
              {(editing || (!items.length && tab === 'certificates')) && (
                <form className="admin-form-panel" onSubmit={saveItem}>
                  <div className="admin-head">
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem' }}>{editing?.id ? `Edit ${config.label.toLowerCase()}` : `New ${config.label.toLowerCase().replace(/s$/, '')}`}</h3>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditing(null); setForm(emptyForm()) }}>Cancel</button>
                  </div>
                  {tab === 'certificates' && (
                    <div className="panel" style={{ padding: '1rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                      <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                        <Upload size={14} /> {uploading ? 'Uploading…' : 'Upload real PDF / JPG / PNG'}
                        <input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" className="sr-only" disabled={uploading} onChange={(e) => void uploadFile(e, 'certificate')} />
                      </label>
                      <span className="mono-label">Max 10 MB · magic-byte validated · saved to persistent storage</span>
                      {Boolean(form.fileUrl) && <a className="text-link" href={String(form.fileUrl)} target="_blank" rel="noreferrer">Preview uploaded file <ExternalLink size={12} /></a>}
                    </div>
                  )}
                  <div className="form-grid">
                    {config.fields.map((f) => (
                      <div className={`field ${f.kind === 'textarea' || f.kind === 'list' ? 'full' : ''}`} key={f.key}>
                        {f.kind === 'checkbox' ? (
                          <label style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', textTransform: 'none', letterSpacing: 0, fontSize: '0.85rem' }}>
                            <input type="checkbox" style={{ width: 'auto' }} checked={Boolean(form[f.key])} onChange={(e) => setForm({ ...form, [f.key]: e.target.checked })} /> {f.label}
                          </label>
                        ) : (
                          <>
                            <label htmlFor={`admin-${f.key}`}>{f.label}</label>
                            {f.kind === 'textarea' || f.kind === 'list' ? (
                              <textarea id={`admin-${f.key}`} rows={f.kind === 'list' ? 4 : 3} value={String(form[f.key] ?? '')} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
                            ) : f.kind === 'select' ? (
                              <select id={`admin-${f.key}`} value={String(form[f.key] ?? '')} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}>
                                <option value="">Select…</option>
                                {(f.options || []).map((o) => <option key={o} value={o}>{o}</option>)}
                              </select>
                            ) : (
                              <input id={`admin-${f.key}`} type={f.kind === 'number' ? 'number' : f.kind === 'url' ? 'url' : 'text'} value={String(form[f.key] ?? '')} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
                            )}
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop: '1.25rem', display: 'flex', gap: '0.75rem' }}>
                    <button className="btn btn-primary btn-sm" type="submit" disabled={saving}>{saving ? 'Saving…' : editing?.id ? 'Save changes' : 'Create record'}</button>
                  </div>
                </form>
              )}

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Title / Name</th>
                      <th>Category / Detail</th>
                      <th>Status</th>
                      <th>Document</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.length === 0 ? <tr><td colSpan={5}>No records yet. Use “New” to add one.</td></tr> : items.map((item) => (
                      <tr key={String(item.id)}>
                        <td><strong>{String(item.title || item.name || `#${item.id}`)}</strong><br /><span className="mono-label">{String(item.slug || item.credentialId || '')}</span></td>
                        <td>{String(item.category || item.level || item.period || '')}</td>
                        <td><span className={`tag ${item.status === 'published' ? 'tag-turquoise' : 'tag-amber'}`}>{String(item.status || '—')}</span></td>
                        <td>{item.fileUrl ? <a href={String(item.fileUrl)} target="_blank" rel="noreferrer" className="text-link">View <ExternalLink size={11} /></a> : '—'}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                            <button className="btn btn-outline btn-sm" type="button" onClick={() => { setEditing(item); setForm(toFormState(item)); }}>Edit</button>
                            <button className="btn btn-danger btn-sm" type="button" onClick={() => void deleteItem(item.id)} aria-label="Delete"><Trash2 size={13} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {!loading && tab === 'profile' && profile && (
            <form className="panel" style={{ padding: '1.5rem' }} onSubmit={saveProfile}>
              <div className="form-grid">
                {Object.entries(profile).filter(([key]) => key !== 'updated_at').map(([key, value]) => (
                  <div className={`field ${key === 'intro' || key === 'background' || key === 'philosophy' || key === 'aspirations' || key === 'roles' || key === 'interests' ? 'full' : ''}`} key={key}>
                    <label htmlFor={`profile-${key}`}>{key.replace(/([A-Z])/g, ' $1')}</label>
                    {Array.isArray(value)
                      ? <textarea id={`profile-${key}`} rows={4} value={(value as string[]).join('\n')} onChange={(e) => setProfile({ ...profile, [key]: e.target.value })} />
                      : ['intro', 'background', 'philosophy', 'aspirations'].includes(key)
                        ? <textarea id={`profile-${key}`} rows={4} value={String(value ?? '')} onChange={(e) => setProfile({ ...profile, [key]: e.target.value })} />
                        : <input id={`profile-${key}`} value={String(value ?? '')} onChange={(e) => setProfile({ ...profile, [key]: e.target.value })} />}
                  </div>
                ))}
              </div>
              <button className="btn btn-primary btn-sm" style={{ marginTop: '1.25rem' }} type="submit">Save profile</button>
            </form>
          )}

          {!loading && tab === 'media' && (
            <>
              <div className="panel" style={{ padding: '1rem', marginBottom: '1.25rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={14} /> {uploading ? 'Uploading…' : 'Upload image / SVG'}
                  <input type="file" accept=".jpg,.jpeg,.png,.webp,.svg,image/jpeg,image/png,image/webp,image/svg+xml" className="sr-only" disabled={uploading} onChange={(e) => void uploadFile(e, 'media')} />
                </label>
                <span className="mono-label">Max 8 MB · stored persistently on disk</span>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>File</th><th>Original name</th><th>Type</th><th>Size</th><th>Actions</th></tr></thead>
                  <tbody>
                    {media.length === 0 ? <tr><td colSpan={5}>No uploaded media yet.</td></tr> : media.map((m) => (
                      <tr key={String(m.id)}>
                        <td><a href={String(m.url)} target="_blank" rel="noreferrer" className="text-link">{String(m.filename)} <ExternalLink size={11} /></a></td>
                        <td>{String(m.original_name)}</td>
                        <td>{String(m.mime)}</td>
                        <td>{String(m.size)} B</td>
                        <td><button className="btn btn-danger btn-sm" type="button" onClick={async () => { if (!window.confirm('Remove media record?')) return; await apiFetch(`/admin/media/${m.id}`, { method: 'DELETE' }); await loadTab('media') }}><Trash2 size={13} /></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {!loading && tab === 'messages' && (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th>From</th><th>Subject</th><th>Message</th><th>Date</th><th>Actions</th></tr></thead>
                <tbody>
                  {messages.length === 0 ? <tr><td colSpan={5}>No contact messages yet.</td></tr> : messages.map((m) => (
                    <tr key={String(m.id)}>
                      <td><strong>{String(m.name)}</strong><br /><a href={`mailto:${String(m.email)}`} style={{ color: 'var(--blue)' }}>{String(m.email)}</a></td>
                      <td>{String(m.subject)}</td>
                      <td style={{ maxWidth: 420, whiteSpace: 'pre-wrap' }}>{String(m.message)}</td>
                      <td>{String(m.created_at)}</td>
                      <td><button className="btn btn-outline btn-sm" type="button" onClick={async () => { await apiFetch(`/admin/messages/${m.id}`, { method: 'PATCH', body: JSON.stringify({ isRead: !m.is_read }) }); await loadTab('messages') }}>{m.is_read ? 'Mark unread' : 'Mark read'}</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && tab === 'settings' && (
            <div className="panel" style={{ padding: '1.5rem' }}>
              <span className="mono-label">Site settings (JSON)</span>
              <p className="body-copy" style={{ fontSize: '0.85rem', marginTop: '0.4rem' }}>Controls category lists, site name, tagline and GitHub username.</p>
              <textarea rows={16} style={{ width: '100%', marginTop: '1rem', fontFamily: 'var(--font-mono)', fontSize: '0.82rem', padding: '1rem', background: 'var(--surface-strong)', border: '1px solid var(--hairline)' }} value={settingsText} onChange={(e) => setSettingsText(e.target.value)} />
              <button className="btn btn-primary btn-sm" style={{ marginTop: '1rem' }} type="button" onClick={() => void saveSettings()}>Save settings</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

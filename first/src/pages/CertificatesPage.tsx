import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, ShieldCheck } from 'lucide-react'
import { useApi } from '../lib/api'
import type { Certificate } from '../lib/api'
import { useSeo } from '../lib/seo'
import { accentPalette } from '../data/siteData'
import { ApiErrorState, Breadcrumbs, Modal, Reveal, SkeletonGrid } from '../components/UI'
import { CertificateArtwork } from '../components/Artwork'
import { EditorialMaskReveal } from '../components/ScrollMotion'
import CertificateViewer from '../components/CertificateViewer'
import SceneCanvas from '../components/SceneCanvas'

export default function CertificatesPage() {
  useSeo('Certificates', '12 verified certificates with real PDF documents, credential IDs and issuer verification links. Explore the Knowledge Archive.', '/certificates')
  const { data, loading, error, reload } = useApi<{ items: Certificate[] }>('/public/certificates', [])
  const bootstrap = useApi<{ settings: Record<string, string[] | string> }>('/public/bootstrap', [])
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState('featured')
  const [activeSlug, setActiveSlug] = useState<string | null>(null)
  const [archiveOpen, setArchiveOpen] = useState(false)
  const [verifyOpen, setVerifyOpen] = useState(false)
  const [verifyInput, setVerifyInput] = useState('')
  const [verifying, setVerifying] = useState(false)
  const [verifyResult, setVerifyResult] = useState<{ valid: boolean; title?: string; issuer?: string; credentialId?: string; error?: string } | null>(null)

  const categories = (bootstrap.data?.settings.certificateCategories as string[] | undefined) || defaultCategories()

  const items = useMemo(() => {
    let rows = (data?.items || []).filter((c) => {
      const q = query.trim().toLowerCase()
      return (category === 'All' || c.category === category) &&
        (!q || `${c.title} ${c.issuer} ${c.credentialId} ${c.category} ${c.skills.join(' ')}`.toLowerCase().includes(q))
    })
    if (sort === 'newest') rows = [...rows].sort((a, b) => (b.issueDate || '').localeCompare(a.issueDate || ''))
    else if (sort === 'oldest') rows = [...rows].sort((a, b) => (a.issueDate || '').localeCompare(b.issueDate || ''))
    else if (sort === 'az') rows = [...rows].sort((a, b) => a.title.localeCompare(b.title))
    else rows = [...rows].sort((a, b) => Number(b.featured) - Number(a.featured) || a.sortOrder - b.sortOrder)
    return rows
  }, [data, query, category, sort])

  // Deep-link ?highlight=<slug> opens the real document viewer without an effect
  const highlight = params.get('highlight')
  const active = (data?.items || []).find((c) => c.slug === (activeSlug || highlight)) || null
  const openCertificate = (cert: Certificate) => {
    setActiveSlug(cert.slug)
    if (highlight) {
      const next = new URLSearchParams(params)
      next.delete('highlight')
      setParams(next, { replace: true })
    }
  }
  const closeCertificate = () => {
    setActiveSlug(null)
    if (highlight) {
      const next = new URLSearchParams(params)
      next.delete('highlight')
      setParams(next, { replace: true })
    }
  }

  const verifySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const value = verifyInput.trim()
    if (!value) return
    setVerifying(true)
    try {
      const res = await fetch(`/api/public/certificates/${encodeURIComponent(value)}/verify`)
      setVerifyResult(await res.json())
    } catch {
      setVerifyResult({ valid: false, error: 'Verification service is unavailable.' })
    } finally {
      setVerifying(false)
    }
  }

  return (
    <div className="container page-shell" style={{ paddingBottom: 'clamp(3rem, 5vw, 4.5rem)' }}>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Certificates' }]} />
      <header className="page-masthead">
        <span className="eyebrow"><span className="dot" /> 05 / The Knowledge Archive</span>
        <EditorialMaskReveal>
          <h1 className="display-lg">Credentials you can <span className="editorial">inspect.</span></h1>
        </EditorialMaskReveal>
        <p className="lead">Every document here is a real certificate issued to Vishal R. Open any tile to view, zoom, download or verify the original PDF.</p>
        <div className="masthead-meta">
          <span>{data?.items.length ?? '—'} VERIFIED DOCUMENTS</span>
          <button className="text-link" type="button" onClick={() => setArchiveOpen(true)} style={{ background: 'none', border: 0, borderBottom: '1px solid var(--sand)', padding: 0, paddingBottom: '0.25rem' }}>
            Enter 3D archive
          </button>
          <button className="text-link" type="button" onClick={() => setVerifyOpen((v) => !v)} style={{ background: 'none', border: 0, borderBottom: '1px solid var(--sand)', padding: 0, paddingBottom: '0.25rem' }}>
            <ShieldCheck size={14} /> Verify a credential ID
          </button>
        </div>
      </header>

      {verifyOpen && (
        <form onSubmit={verifySubmit} className="panel" style={{ padding: '1.15rem 1.35rem', marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <label className="search-box" style={{ flex: '1 1 260px' }}>
            <ShieldCheck size={15} color="var(--blue)" />
            <span className="sr-only">Credential ID</span>
            <input value={verifyInput} onChange={(e) => setVerifyInput(e.target.value)} placeholder="Enter credential ID (e.g. 322155009DB23AIOCP)" />
          </label>
          <button className="btn btn-primary btn-sm" type="submit" disabled={verifying || !verifyInput.trim()}>
            {verifying ? 'Checking…' : 'Verify ID'}
          </button>
          <button className="btn btn-outline btn-sm" type="button" onClick={() => { setVerifyOpen(false); setVerifyResult(null) }}>Close</button>
        </form>
      )}

      {verifyResult && (
        <div className={`${verifyResult.valid ? 'form-success' : 'form-error'}`} style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }} role="status">
          <span>
            {verifyResult.valid
              ? `Valid: ${verifyResult.title} — ${verifyResult.issuer} (Credential ID: ${verifyResult.credentialId || 'document-based'})`
              : verifyResult.error || 'No published credential matches that identifier.'}
          </span>
          <button type="button" style={{ background: 'none', border: 0, textDecoration: 'underline' }} onClick={() => setVerifyResult(null)}>Dismiss</button>
        </div>
      )}

      <div className="filter-bar">
        <label className="search-box">
          <Search size={15} color="var(--ink-muted)" />
          <span className="sr-only">Search certificates</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title, issuer, credential ID…" />
        </label>
        <select className="select-input" aria-label="Sort certificates" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="featured">Featured first</option>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="az">Title A–Z</option>
        </select>
        <div className="filter-chips">
          {['All', ...categories].map((c) => (
            <button key={c} type="button" className={`filter-chip ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>{c}</button>
          ))}
        </div>
      </div>

      {error ? (
        <ApiErrorState message={error} onRetry={reload} />
      ) : loading ? (
        <SkeletonGrid count={6} height={330} />
      ) : items.length === 0 ? (
        <div className="panel" style={{ padding: '2.5rem', textAlign: 'center' }}>
          <p className="body-copy">No certificates match that filter.</p>
          <button className="btn btn-outline btn-sm" style={{ marginTop: '1rem' }} onClick={() => { setQuery(''); setCategory('All') }}>Clear filters</button>
        </div>
      ) : (
        <div className={items.length === 1 ? '' : items.length === 2 ? 'grid-2' : 'grid-3'}>
          {items.map((cert, i) => (
            <Reveal key={cert.id} delay={Math.min(i * 0.04, 0.25)}>
              <button
                type="button"
                className="cert-tile card card-hover"
                style={{ '--accent': accentPalette[i % accentPalette.length] } as React.CSSProperties}
                onClick={() => openCertificate(cert)}
                aria-label={`View ${cert.title} certificate`}
              >
                <CertificateArtwork
                  issuer={cert.issuer}
                  title={cert.title}
                  issueDate={cert.issueDate}
                  fileType={cert.fileType}
                  credentialId={cert.credentialId}
                />
                <div className="card-meta" style={{ width: '100%' }}>
                  <span className="mono-label">{cert.category}</span>
                  {cert.featured && <span className="tag tag-blue">Featured</span>}
                </div>
                <h3 style={{ fontSize: '1.3rem' }}>{cert.title}</h3>
                <p style={{ fontSize: '0.84rem' }}>{cert.issuer}{cert.issueDate ? ` · ${cert.issueDate}` : ''}</p>
                {cert.credentialId && (
                  <span className="mono-label" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '100%' }}>
                    ID: {cert.credentialId}
                  </span>
                )}
                <div className="card-footer" style={{ width: '100%' }}>
                  <span className="text-link">Open PDF document</span>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      )}

      <CertificateViewer key={active?.id || 'closed'} certificate={active} onClose={closeCertificate} />

      <Modal open={archiveOpen} onClose={() => setArchiveOpen(false)} label="3D Knowledge Archive">
        <div className="viewer" style={{ gridTemplateColumns: '1fr', height: 'min(88vh, 780px)' }}>
          <div className="viewer-main">
            <div className="viewer-toolbar"><span className="mono-label" style={{ color: 'var(--cream)' }}>3D KNOWLEDGE ARCHIVE · DRAG TO EXPLORE</span></div>
            <div style={{ position: 'relative', flex: 1, minHeight: 500 }}>
              <SceneCanvas scene="archive" minHeight={500} />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  )
}

function defaultCategories(): string[] {
  return [
    'AI and Machine Learning', 'Cloud Computing', 'Database', 'Cybersecurity',
    'Data Analytics', 'Programming', 'Professional Development',
  ]
}

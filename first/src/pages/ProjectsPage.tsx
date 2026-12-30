import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Search } from 'lucide-react'
import { GitHubIcon } from '../components/BrandIcons'
import { useApi } from '../lib/api'
import type { GitHubData, Project } from '../lib/api'
import { useSeo } from '../lib/seo'
import { ApiErrorState, Breadcrumbs, Reveal, SectionHeading, SkeletonGrid } from '../components/UI'
import { ProjectArtwork } from '../components/Artwork'
import { EditorialMaskReveal } from '../components/ScrollMotion'

export default function ProjectsPage() {
  useSeo('Projects', 'Case studies for RECALLMAP, BloodLink, CareerX, ISL Translator, Zero Trust Network Access and more — with real GitHub links.', '/projects')
  const { data, loading, error, reload } = useApi<{ items: Project[] }>('/public/projects', [])
  const github = useApi<GitHubData>('/public/github', [])
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const categories = useMemo(() => ['All', ...new Set((data?.items || []).map((p) => p.category))], [data])

  const items = (data?.items || []).filter((p) => {
    const matchesCategory = category === 'All' || p.category === category
    const q = query.trim().toLowerCase()
    const matchesQuery = !q || `${p.title} ${p.summary} ${p.category} ${p.stack.join(' ')}`.toLowerCase().includes(q)
    return matchesCategory && matchesQuery
  })

  // Balanced 1 + 6 layout when viewing the full unfiltered catalog (avoids a 3+3+1 orphan row)
  const useSpotlight = category === 'All' && !query.trim() && items.length === 7
  const spotlight = useSpotlight ? items[0] : null
  const gridItems = useSpotlight ? items.slice(1) : items

  return (
    <div className="container page-shell">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Projects' }]} />
      <header className="page-masthead">
        <span className="eyebrow"><span className="dot" /> 03 / Projects</span>
        <EditorialMaskReveal>
          <h1 className="display-lg">Work with <span className="editorial">architecture.</span></h1>
        </EditorialMaskReveal>
        <p className="lead">Every case study documents the problem, the design, the stack, the constraints and what is genuinely finished — no inflated metrics.</p>
        <div className="masthead-meta"><span>{data?.items.length ?? '—'} CASE STUDIES</span><span>REAL REPOSITORIES</span><span>HONEST STATUS</span></div>
      </header>

      <div className="filter-bar">
        <label className="search-box">
          <Search size={15} color="var(--ink-muted)" />
          <span className="sr-only">Search projects</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by title, stack, domain…" />
        </label>
        <div className="filter-chips">
          {categories.map((c) => (
            <button key={c} type="button" className={`filter-chip ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>{c}</button>
          ))}
        </div>
      </div>

      {error ? (
        <ApiErrorState message={error} onRetry={reload} />
      ) : loading ? (
        <SkeletonGrid count={6} height={340} />
      ) : items.length === 0 ? (
        <div className="panel" style={{ padding: '2.5rem', textAlign: 'center' }}>
          <p className="body-copy">No projects match that filter.</p>
          <button className="btn btn-outline btn-sm" style={{ marginTop: '1rem' }} onClick={() => { setQuery(''); setCategory('All') }}>Clear filters</button>
        </div>
      ) : (
        <>
          {spotlight && (
            <Reveal>
              <article className="card card-hover spotlight-card" style={{ '--accent': spotlight.accent } as React.CSSProperties}>
                <ProjectArtwork visual={spotlight.visual} title={spotlight.title} accent={spotlight.accent} />
                <div className="spotlight-body">
                  <div className="card-meta">
                    <span className="mono-label">Flagship · {spotlight.category}</span>
                    <span className="tag tag-blue">Featured Case Study</span>
                  </div>
                  <h3 style={{ fontSize: 'clamp(1.85rem, 3vw, 2.6rem)' }}>{spotlight.title}</h3>
                  <p>{spotlight.summary}</p>
                  <p style={{ fontSize: '0.86rem' }}>{spotlight.problem}</p>
                  <div className="stack-row">{spotlight.stack.map((s) => <span className="tag" key={s}>{s}</span>)}</div>
                  <div className="card-footer" style={{ marginTop: '0.5rem' }}>
                    <Link to={`/projects/${spotlight.slug}`} className="btn btn-primary btn-sm">Inspect case study <ArrowRight size={14} /></Link>
                    {spotlight.githubUrl && (
                      <a className="btn btn-outline btn-sm" href={spotlight.githubUrl} target="_blank" rel="noreferrer">
                        <GitHubIcon width={14} height={14} /> Source
                      </a>
                    )}
                  </div>
                </div>
              </article>
            </Reveal>
          )}

          <div className={gridItems.length === 1 ? '' : gridItems.length % 2 === 0 && gridItems.length !== 6 ? 'grid-2' : 'grid-3'}>
            {gridItems.map((p, i) => (
              <Reveal key={p.id} delay={Math.min(i * 0.05, 0.25)}>
                <article className="card card-hover" style={{ '--accent': p.accent, height: '100%' } as React.CSSProperties}>
                  <ProjectArtwork visual={p.visual} title={p.title} accent={p.accent} />
                  <div className="card-meta"><span className="mono-label">{p.category}</span>{p.featured && <span className="tag tag-blue">Featured</span>}</div>
                  <h3>{p.title}</h3>
                  <p>{p.summary}</p>
                  <div className="stack-row">{p.stack.slice(0, 5).map((s) => <span className="tag" key={s}>{s}</span>)}</div>
                  <div className="card-footer">
                    <Link to={`/projects/${p.slug}`} className="text-link">Case study <ArrowRight size={14} /></Link>
                    {p.githubUrl && <a className="icon-btn" href={p.githubUrl} target="_blank" rel="noreferrer" aria-label={`${p.title} on GitHub`}><GitHubIcon width={15} height={15} /></a>}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </>
      )}

      <section className="section">
        <SectionHeading kicker="GitHub Showcase" title="Live public repositories." description="Fetched from the GitHub API with server-side caching. Graceful fallback if GitHub is unreachable." />
        {github.data?.unavailable && (
          <div className="form-error">GitHub is temporarily unavailable. Repository case studies above remain accessible.</div>
        )}
        {github.data?.stale && !github.data.unavailable && (
          <p className="mono-label" style={{ marginBottom: '1rem' }}>Showing last cached GitHub snapshot.</p>
        )}
        <div className="grid-2">
          {(github.data?.repos || []).map((repo) => (
            <a className="panel card-hover" key={repo.name} href={repo.htmlUrl} target="_blank" rel="noreferrer" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                <strong style={{ fontSize: '0.95rem' }}>{repo.name}</strong>
                <ArrowRight size={15} color="var(--blue)" />
              </div>
              <p className="body-copy" style={{ fontSize: '0.84rem' }}>{repo.description || 'Repository source code and documentation.'}</p>
              <div className="stack-row" style={{ marginTop: 'auto' }}><span className="tag">{repo.language || 'Mixed'}</span><span className="tag">★ {repo.stars}</span><span className="tag">Forks {repo.forks}</span></div>
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}

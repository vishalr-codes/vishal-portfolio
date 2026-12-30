import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight, Layers } from 'lucide-react'
import { GitHubIcon } from '../components/BrandIcons'
import { useApi } from '../lib/api'
import type { Project } from '../lib/api'
import { useSeo } from '../lib/seo'
import { Breadcrumbs, PageLoader, Reveal, SectionHeading } from '../components/UI'
import SceneCanvas from '../components/SceneCanvas'

export default function ProjectDetailPage() {
  const { slug = '' } = useParams()
  const { data, loading, error } = useApi<{ item: Project }>(`/public/projects/${encodeURIComponent(slug)}`, [slug])
  const allProjects = useApi<{ items: Project[] }>('/public/projects', [])
  const project = data?.item
  useSeo(project?.title || 'Project', project?.summary || 'Project case study.', `/projects/${slug}`)

  const siblings = allProjects.data?.items || []
  const currentIdx = siblings.findIndex((p) => p.slug === slug)
  const prevProject = currentIdx > 0 ? siblings[currentIdx - 1] : null
  const nextProject = currentIdx >= 0 && currentIdx < siblings.length - 1 ? siblings[currentIdx + 1] : null

  if (loading) return <div className="container page-shell"><PageLoader label="Loading case study" /></div>
  if (error || !project) {
    return (
      <div className="container page-shell">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Projects', to: '/projects' }, { label: 'Not found' }]} />
        <div className="panel" style={{ padding: '3rem', textAlign: 'center', marginTop: '2rem' }}>
          <h1 className="display-md">Case study not found</h1>
          <p className="body-copy" style={{ marginTop: '0.75rem' }}>{error || 'This project is not published.'}</p>
          <Link className="btn btn-primary" style={{ marginTop: '1.5rem' }} to="/projects">Back to projects</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container page-shell">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Projects', to: '/projects' }, { label: project.title }]} />
      <header className="page-masthead">
        <span className="eyebrow"><span className="dot" /> Case Study · {project.category}</span>
        <h1 className="display-lg" style={{ marginTop: '0.85rem' }}>{project.title}</h1>
        <p className="lead">{project.summary}</p>
        <div className="masthead-meta">
          <span>{project.stack.length} TECHNOLOGIES</span>
          {project.githubUrl && <a className="text-link" href={project.githubUrl} target="_blank" rel="noreferrer"><GitHubIcon width={14} height={14} /> GitHub repository <ArrowUpRight size={13} /></a>}
          {project.demoUrl && <a className="text-link" href={project.demoUrl} target="_blank" rel="noreferrer">Live demo <ArrowUpRight size={13} /></a>}
        </div>
      </header>

      <section className="core-frame" style={{ minHeight: 380, marginBottom: '2.75rem' }}>
        <div className="core-tag"><span className="dot" /> PROJECT WORLD · INTERACTIVE MODEL</div>
        <div className="core-chip top-right" style={{ '--accent': project.accent } as React.CSSProperties}>{project.visual.toUpperCase()}</div>
        <SceneCanvas scene="project" visual={project.visual} minHeight={380} />
        <div className="core-coord">DRAG TO ROTATE · WEBGL FALLBACK READY</div>
      </section>

      <section className="section-tight">
        <div className="asymmetric-wide">
          <div style={{ display: 'grid', gap: '2rem' }}>
            <Reveal>
              <SectionHeading kicker="01 / Problem" title="Why this exists." />
              <p className="lead">{project.problem}</p>
            </Reveal>
            <Reveal>
              <SectionHeading kicker="02 / Solution" title="How it is designed." />
              <p className="lead">{project.solution}</p>
            </Reveal>
            <Reveal>
              <SectionHeading kicker="03 / Features" title="What the system does." />
              <div className="grid-2">
                {project.features.map((feature) => (
                  <div className="panel" key={feature} style={{ padding: '1rem 1.25rem', fontSize: '0.88rem', color: 'var(--ink-soft)' }}>{feature}</div>
                ))}
              </div>
            </Reveal>
          </div>
          <aside style={{ display: 'grid', gap: '1.25rem', alignContent: 'start' }}>
            <div className="panel" style={{ padding: '1.5rem' }}>
              <span className="mono-label"><Layers size={13} style={{ verticalAlign: '-2px', marginRight: 6 }} /> Stack</span>
              <div className="stack-row" style={{ marginTop: '0.85rem' }}>{project.stack.map((s) => <span className="tag tag-blue" key={s}>{s}</span>)}</div>
            </div>
            {project.architecture.length > 0 && (
              <div className="panel" style={{ padding: '1.5rem' }}>
                <span className="mono-label">Architecture modules</span>
                <ul style={{ marginTop: '0.85rem', display: 'grid', gap: '0.6rem' }}>
                  {project.architecture.map((layer, i) => (
                    <li key={layer} style={{ display: 'flex', gap: '0.6rem', fontSize: '0.86rem', color: 'var(--ink-soft)' }}>
                      <span className="mono-label" style={{ color: 'var(--blue)' }}>0{i + 1}</span>{layer}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="panel-dark" style={{ padding: '1.5rem' }}>
              <span className="kicker dark"><span className="dot" /> Honest scope</span>
              <p style={{ marginTop: '0.75rem', fontSize: '0.88rem', color: 'rgba(245,241,232,0.8)', lineHeight: 1.7 }}>{project.learnings}</p>
            </div>
          </aside>
        </div>
      </section>

      <section className="section-tight" style={{ paddingBottom: 'clamp(3rem, 5vw, 4.5rem)' }}>
        <div className="grid-2">
          {project.challenges && (
            <div className="panel" style={{ padding: '1.75rem' }}>
              <span className="mono-label">Challenges & constraints</span>
              <p className="body-copy" style={{ marginTop: '0.75rem' }}>{project.challenges}</p>
            </div>
          )}
          {project.learnings && (
            <div className="panel" style={{ padding: '1.75rem' }}>
              <span className="mono-label">What I learned</span>
              <p className="body-copy" style={{ marginTop: '0.75rem' }}>{project.learnings}</p>
            </div>
          )}
        </div>

        <hr className="rule" />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to="/projects" className="btn btn-outline btn-sm"><ArrowLeft size={14} /> All projects</Link>
            {prevProject && (
              <Link to={`/projects/${prevProject.slug}`} className="btn btn-outline btn-sm">Prev: {prevProject.title}</Link>
            )}
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {nextProject && (
              <Link to={`/projects/${nextProject.slug}`} className="btn btn-outline btn-sm">Next: {nextProject.title} <ArrowRight size={14} /></Link>
            )}
            <Link to="/contact" className="btn btn-primary btn-sm">Discuss this work <ArrowUpRight size={14} /></Link>
          </div>
        </div>
      </section>
    </div>
  )
}

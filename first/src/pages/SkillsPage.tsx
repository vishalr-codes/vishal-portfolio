import { useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, Search } from 'lucide-react'
import { useApi } from '../lib/api'
import type { Skill } from '../lib/api'
import { useSeo } from '../lib/seo'
import { accentPalette } from '../data/siteData'
import { ApiErrorState, Breadcrumbs, Reveal, SkeletonGrid } from '../components/UI'
import { EditorialMaskReveal } from '../components/ScrollMotion'
import SceneCanvas from '../components/SceneCanvas'

export default function SkillsPage() {
  useSeo('Skills', 'Interactive Technology Universe — 36 documented skills with honest proficiency levels and related projects.', '/skills')
  const { data, loading, error, reload } = useApi<{ items: Skill[] }>('/public/skills', [])
  const [params, setParams] = useSearchParams()
  const initialCat = params.get('category') || 'All'
  const [category, setCategory] = useState(initialCat)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Skill | null>(null)
  const detailRef = useRef<HTMLDivElement>(null)

  const categories = useMemo(() => ['All', ...new Set((data?.items || []).map((s) => s.category))], [data])
  const filtered = (data?.items || []).filter((s) => {
    const q = query.trim().toLowerCase()
    return (category === 'All' || s.category === category) && (!q || `${s.name} ${s.description} ${s.level} ${s.category}`.toLowerCase().includes(q))
  })

  const pickCategory = (next: string) => {
    setCategory(next)
    const p = new URLSearchParams(params)
    if (next === 'All') p.delete('category')
    else p.set('category', next)
    setParams(p, { replace: true })
  }

  const pickSkill = (skill: Skill) => {
    setSelected(skill)
    window.setTimeout(() => detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60)
  }

  const activeDomains = categories.filter((c) => c !== 'All' && (category === 'All' || category === c))
    .map((cat, idx) => ({ cat, idx, items: filtered.filter((s) => s.category === cat) }))
    .filter((d) => d.items.length > 0)

  return (
    <div className="container page-shell" style={{ paddingBottom: 'clamp(3rem, 5vw, 4.5rem)' }}>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Skills' }]} />
      <header className="page-masthead">
        <span className="eyebrow"><span className="dot" /> 04 / Technology Universe</span>
        <EditorialMaskReveal>
          <h1 className="display-lg">Tools, languages & <span className="editorial">craft.</span></h1>
        </EditorialMaskReveal>
        <p className="lead">An honest map of what I use daily, what I can work with, and what I am still exploring — linked to the projects that prove it.</p>
        <div className="masthead-meta"><span>{data?.items.length ?? '—'} SKILLS</span><span>{categories.length - 1} DOMAINS</span><span>INTERACTIVE 3D MODEL</span></div>
      </header>

      <div className="core-frame" style={{ minHeight: 380, marginBottom: '2.25rem' }}>
        <div className="core-tag"><span className="dot" /> TECHNOLOGY UNIVERSE</div>
        <div className="core-chip top-right">{category === 'All' ? 'ALL DOMAINS' : category.toUpperCase()}</div>
        <SceneCanvas scene="universe" activeCategory={category === 'All' ? '' : category} minHeight={380} />
        <div className="core-coord">DRAG TO ROTATE · SELECT A DOMAIN OR SKILL BELOW</div>
      </div>

      <div className="filter-bar">
        <label className="search-box">
          <Search size={15} color="var(--ink-muted)" />
          <span className="sr-only">Search skills</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search a technology…" />
        </label>
        <div className="filter-chips">
          {categories.map((c) => (
            <button key={c} type="button" className={`filter-chip ${category === c ? 'active' : ''}`} onClick={() => pickCategory(c)}>{c}</button>
          ))}
        </div>
      </div>

      {selected && (
        <div ref={detailRef} className="panel" style={{ padding: '1.75rem', marginBottom: '2rem', borderLeft: '3px solid var(--blue)' }}>
          <div className="card-meta" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
            <div>
              <span className="mono-label" style={{ color: 'var(--blue)' }}>{selected.category} · {selected.level}</span>
              <h3 className="display-md" style={{ fontSize: '1.9rem', marginTop: '0.25rem' }}>{selected.name}</h3>
            </div>
            <button className="btn btn-outline btn-sm" type="button" onClick={() => setSelected(null)}>Close</button>
          </div>
          <p className="body-copy" style={{ marginTop: '0.85rem', maxWidth: '72ch' }}>{selected.description}</p>
          {selected.relatedProjects.length > 0 && (
            <div style={{ marginTop: '1.15rem' }}>
              <span className="mono-label">Related case studies</span>
              <div className="stack-row" style={{ marginTop: '0.6rem' }}>
                {selected.relatedProjects.map((slug) => (
                  <Link className="tag tag-blue" key={slug} to={`/projects/${slug}`}>{slug} <ArrowRight size={11} /></Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {error ? (
        <ApiErrorState message={error} onRetry={reload} />
      ) : loading ? (
        <SkeletonGrid count={6} height={190} />
      ) : activeDomains.length === 0 ? (
        <div className="panel" style={{ padding: '2.5rem', textAlign: 'center' }}>
          <p className="body-copy">No skills match that filter.</p>
          <button className="btn btn-outline btn-sm" style={{ marginTop: '1rem' }} onClick={() => { setQuery(''); pickCategory('All') }}>Clear filters</button>
        </div>
      ) : (
        <div className={activeDomains.length === 1 ? '' : 'skills-bento'}>
          {activeDomains.map(({ cat, idx, items }) => (
            <Reveal key={cat} delay={Math.min(idx * 0.04, 0.24)}>
              <section className="panel skills-bento-card" style={{ borderTop: `2px solid ${accentPalette[idx % accentPalette.length]}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.75rem' }}>
                  <div>
                    <span className="mono-label" style={{ color: accentPalette[idx % accentPalette.length] }}>
                      {String(idx + 1).padStart(2, '0')} / Domain
                    </span>
                    <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.65rem', fontWeight: 600, marginTop: '0.2rem' }}>{cat}</h2>
                  </div>
                  <span className="mono-label">{items.length}</span>
                </div>
                <div className="skill-pill-grid">
                  {items.map((skill) => (
                    <button
                      key={skill.id}
                      type="button"
                      className={`skill-item ${selected?.id === skill.id ? 'selected' : ''}`}
                      onClick={() => pickSkill(skill)}
                    >
                      <strong>{skill.name}</strong>
                      <small>{skill.level}</small>
                    </button>
                  ))}
                </div>
              </section>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  )
}

import { useMemo, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApi } from '../lib/api'
import type { Achievement } from '../lib/api'
import { useSeo } from '../lib/seo'
import { accentPalette } from '../data/siteData'
import { ApiErrorState, Breadcrumbs, Reveal } from '../components/UI'
import { EditorialMaskReveal } from '../components/ScrollMotion'

export default function AchievementsPage() {
  useSeo('Achievements', 'Verified academic distinctions, technical accomplishments, certifications and open-source milestones.', '/achievements')
  const { data, loading, error, reload } = useApi<{ items: Achievement[] }>('/public/achievements', [])
  const [category, setCategory] = useState('All')
  const categories = useMemo(() => ['All', ...new Set((data?.items || []).map((a) => a.category))], [data])
  const items = (data?.items || []).filter((a) => category === 'All' || a.category === category)

  return (
    <div className="container page-shell" style={{ paddingBottom: 'clamp(3rem, 5vw, 4.5rem)' }}>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Achievements' }]} />
      <header className="page-masthead">
        <span className="eyebrow"><span className="dot" /> 07 / Achievements</span>
        <EditorialMaskReveal>
          <h1 className="display-lg">Recognition, <span className="editorial">earned.</span></h1>
        </EditorialMaskReveal>
        <p className="lead">Only documented distinctions — academic results, a TEDx speaking placement, certifications and public work.</p>
      </header>

      <div className="filter-bar">
        <div className="filter-chips">
          {categories.map((c) => (
            <button key={c} type="button" className={`filter-chip ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>{c}</button>
          ))}
        </div>
        <span className="mono-label" style={{ marginLeft: 'auto' }}>{items.length} RECORDS</span>
      </div>

      {error ? (
        <ApiErrorState message={error} onRetry={reload} />
      ) : loading ? (
        <div className="grid-2">{[1, 2, 3, 4].map((n) => <div key={n} className="skeleton" style={{ height: 180 }} />)}</div>
      ) : (
        <div className={items.length === 1 ? '' : 'grid-2'}>
          {items.map((item, i) => (
            <Reveal key={item.id} delay={Math.min(i * 0.05, 0.25)}>
              <article className="card card-hover" style={{ '--accent': accentPalette[i % accentPalette.length], height: '100%' } as React.CSSProperties}>
                <div className="card-meta">
                  <span className="tag tag-amber">{item.category}</span>
                  <span className="mono-label">{item.date || 'Verified milestone'}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <div className="card-footer">
                  <span className="mono-label">{item.issuer}</span>
                  {item.link && (
                    item.link.startsWith('/') ? (
                      <Link className="text-link" to={item.link}>View evidence <ArrowUpRight size={14} /></Link>
                    ) : (
                      <a className="text-link" href={item.link} target="_blank" rel="noreferrer">View evidence <ArrowUpRight size={14} /></a>
                    )
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  )
}

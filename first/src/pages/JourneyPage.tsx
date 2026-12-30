import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApi } from '../lib/api'
import type { Education, Internship, JourneyStep } from '../lib/api'
import { useSeo } from '../lib/seo'
import { ApiErrorState, Breadcrumbs, Reveal, SectionHeading, SkeletonGrid } from '../components/UI'
import { EditorialMaskReveal, StickyStoryRail } from '../components/ScrollMotion'

export default function JourneyPage() {
  useSeo('Journey', 'The chronological path from Computer Science and Business Systems to cloud, data analytics, and full-stack engineering.', '/journey')
  const journey = useApi<{ items: JourneyStep[] }>('/public/journey', [])
  const education = useApi<{ items: Education[] }>('/public/education', [])
  const internships = useApi<{ items: Internship[] }>('/public/internships', [])

  return (
    <div className="container page-shell" style={{ paddingBottom: 'clamp(3rem, 5vw, 4.5rem)' }}>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Journey' }]} />
      <header className="page-masthead">
        <span className="eyebrow"><span className="dot" /> 06 / Journey</span>
        <EditorialMaskReveal>
          <h1 className="display-lg">A path built one <span className="editorial">release</span> at a time.</h1>
        </EditorialMaskReveal>
        <p className="lead">No overnight leaps — a sequence of coursework, internships, experiments and honest reflections.</p>
      </header>

      <section className="section-tight">
        {journey.error ? (
          <ApiErrorState message={journey.error} onRetry={journey.reload} />
        ) : journey.loading ? (
          <SkeletonGrid count={3} height={150} />
        ) : (
          <StickyStoryRail
            kicker="Chronology"
            title="Seven chapters so far."
            description="Every milestone reflects verified coursework, internships, real projects, and credentials from 2022 through graduation in 2026."
            action={<Link to="/achievements" className="text-link">Explore achievements <ArrowRight size={15} /></Link>}
          >
            {journey.data?.items.map((step, i) => (
              <Reveal key={step.id} delay={Math.min(i * 0.05, 0.25)}>
                <article className="story-card">
                  <div className="timeline-header">
                    <span className="story-card-index" style={{ color: 'var(--blue)' }}>{step.label}</span>
                    <span className="mono-label">{step.period}</span>
                  </div>
                  <h3>{step.title}</h3>
                  <p className="body-copy" style={{ fontSize: '0.9rem' }}>{step.description}</p>
                </article>
              </Reveal>
            ))}
          </StickyStoryRail>
        )}
      </section>

      <section className="section">
        <SectionHeading kicker="Verified milestones" title="Education & internships." />
        <div className="grid-2">
          {education.data?.items.map((edu) => (
            <div className="panel" style={{ padding: '1.75rem' }} key={edu.id}>
              <span className="mono-label">Education · {edu.period}</span>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.65rem', marginTop: '0.45rem' }}>{edu.title}</h3>
              <p className="body-copy" style={{ marginTop: '0.4rem', fontSize: '0.9rem' }}>{edu.organization} — {edu.description}</p>
            </div>
          ))}
          {internships.data?.items.map((intern) => (
            <div className="panel" style={{ padding: '1.75rem' }} key={intern.id}>
              <span className="mono-label">{intern.type.replace('_', ' ')} · {intern.period}</span>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.65rem', marginTop: '0.45rem' }}>{intern.title}</h3>
              <p className="body-copy" style={{ marginTop: '0.4rem', fontSize: '0.9rem' }}>{intern.organization} · {intern.location}</p>
              <ul style={{ marginTop: '0.85rem', display: 'grid', gap: '0.45rem' }}>
                {intern.responsibilities.map((r) => <li key={r} style={{ fontSize: '0.85rem', color: 'var(--ink-soft)' }}>— {r}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

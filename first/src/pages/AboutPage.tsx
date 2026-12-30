import { ArrowRight, Download, ExternalLink, Mail, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { GitHubIcon, LinkedInIcon } from '../components/BrandIcons'
import { useApi } from '../lib/api'
import type { BootstrapData, Education, Internship } from '../lib/api'
import { useSeo } from '../lib/seo'
import { ApiErrorState, Breadcrumbs, Reveal, SectionHeading, SkeletonGrid } from '../components/UI'
import { EditorialMaskReveal } from '../components/ScrollMotion'

export default function AboutPage() {
  useSeo('About', 'Education, internships, engineering philosophy and technical interests of Vishal R., B.Tech (Honors) CSBS graduate.', '/about')
  const bootstrap = useApi<BootstrapData>('/public/bootstrap', [])
  const education = useApi<{ items: Education[] }>('/public/education', [])
  const internships = useApi<{ items: Internship[] }>('/public/internships', [])
  const p = bootstrap.data?.profile

  return (
    <div className="container page-shell">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'About' }]} />
      <header className="page-masthead">
        <span className="eyebrow"><span className="dot" /> 02 / About</span>
        <EditorialMaskReveal>
          <h1 className="display-lg">Beyond the <span className="editorial">interface.</span></h1>
        </EditorialMaskReveal>
        <p className="lead">{p?.headline || 'Building ideas. Engineering experiences. Exploring possibilities.'}</p>
        <div className="masthead-meta">
          <span>{p?.location || 'Chennai, India'}</span>
          <span>B.Tech (Honors) CSBS · 2026</span>
          <span>{p?.availability}</span>
        </div>
      </header>

      <section className="section-tight">
        <div className="asymmetric">
          <Reveal>
            <SectionHeading kicker="Story" title="Where engineering meets context." />
            <p className="lead">{p?.intro}</p>
            <p className="body-copy" style={{ marginTop: '1.15rem' }}>{p?.background}</p>
            <p className="body-copy" style={{ marginTop: '1.15rem' }}>{p?.philosophy}</p>
            <div style={{ marginTop: '1.75rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              <a className="btn btn-primary" href={p?.resumeUrl || '/resume/Vishal_Resume.pdf'} download><Download size={15} /> Download Resume</a>
              <Link className="btn btn-outline" to="/contact">Get in touch <ArrowRight size={15} /></Link>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="panel" style={{ padding: 'clamp(1.5rem, 3vw, 2.25rem)' }}>
              <span className="mono-label">Contact & presence</span>
              <div style={{ display: 'grid', gap: '0.9rem', marginTop: '1.25rem' }}>
                <a className="meta-row" href={`mailto:${p?.email || 'vishalr0585@gmail.com'}`} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <Mail size={16} color="var(--blue)" /><strong>{p?.email || 'vishalr0585@gmail.com'}</strong>
                </a>
                <a className="meta-row" href={p?.linkedin || 'https://linkedin.com/in/vishalr-codes'} target="_blank" rel="noreferrer" style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <LinkedInIcon width={16} height={16} color="var(--blue)" /><strong>LinkedIn / in/vishalr-codes</strong><ExternalLink size={13} />
                </a>
                <a className="meta-row" href={p?.github || 'https://github.com/vishalr-codes'} target="_blank" rel="noreferrer" style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <GitHubIcon width={16} height={16} color="var(--blue)" /><strong>GitHub / vishalr-codes</strong><ExternalLink size={13} />
                </a>
                <div className="meta-row" style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <MapPin size={16} color="var(--blue)" /><strong>{p?.location || 'Chennai, India'}</strong>
                </div>
              </div>
              <hr className="rule" style={{ margin: '1.5rem 0' }} />
              <span className="mono-label">What I am drawn to</span>
              <ul style={{ display: 'grid', gap: '0.65rem', marginTop: '0.9rem' }}>
                {(p?.interests || []).map((item, i) => (
                  <li key={item} style={{ display: 'flex', gap: '0.75rem', fontSize: '0.88rem', color: 'var(--ink-soft)' }}>
                    <span className="mono-label" style={{ color: 'var(--blue)' }}>0{i + 1}</span>{item}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <SectionHeading kicker="Education" title="Academic foundation." />
        {education.error ? (
          <ApiErrorState message={education.error} onRetry={education.reload} />
        ) : education.loading ? (
          <SkeletonGrid count={1} height={220} />
        ) : (
          <div style={{ display: 'grid', gap: '1.5rem' }}>
            {education.data?.items.map((edu) => (
              <Reveal key={edu.id}>
                <article className="panel edu-feature">
                  <div>
                    <div className="card-meta" style={{ justifyContent: 'flex-start', gap: '0.75rem', display: 'flex', alignItems: 'center', flexWrap: 'wrap' }}>
                      <span className="tag tag-blue">Education</span>
                      <span className="mono-label">{edu.period}</span>
                    </div>
                    <h3 className="display-md" style={{ fontSize: 'clamp(1.65rem, 2.5vw, 2.25rem)', marginTop: '0.85rem' }}>{edu.title}</h3>
                    <p className="lead" style={{ fontSize: '1rem', marginTop: '0.35rem' }}>{edu.organization}</p>
                    <p className="body-copy" style={{ marginTop: '0.9rem', fontSize: '0.92rem' }}>{edu.description}</p>
                  </div>
                  <div style={{ display: 'grid', gap: '1.25rem', borderLeft: '1px solid var(--hairline)', paddingLeft: 'clamp(0rem, 2vw, 1.75rem)' }}>
                    {edu.responsibilities.length > 0 && (
                      <div>
                        <span className="mono-label">Academic highlights</span>
                        <ul style={{ marginTop: '0.7rem', display: 'grid', gap: '0.5rem' }}>
                          {edu.responsibilities.map((r) => (
                            <li key={r} style={{ fontSize: '0.86rem', color: 'var(--ink-soft)' }}>— {r}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <div>
                      <span className="mono-label">Core technologies & strengths</span>
                      <div className="stack-row" style={{ marginTop: '0.65rem' }}>
                        {[...edu.technologies, ...edu.skills].map((t) => <span className="tag" key={t}>{t}</span>)}
                      </div>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <section className="section" id="experience">
        <SectionHeading
          kicker="Experience"
          title="Internships & applied practice."
          description="Verified from resume and issued internship certificates."
          aside={<Link to="/journey" className="text-link">Full journey <ArrowRight size={15} /></Link>}
          narrow={false}
        />
        {internships.error ? (
          <ApiErrorState message={internships.error} onRetry={internships.reload} />
        ) : internships.loading ? (
          <SkeletonGrid count={3} height={240} />
        ) : (
          <div className="grid-3">
            {internships.data?.items.map((intern, i) => (
              <Reveal key={intern.id} delay={i * 0.06}>
                <article className="card card-hover" style={{ height: '100%' }}>
                  <div className="card-meta">
                    <span className="tag tag-turquoise">{intern.type.replace('_', ' ')}</span>
                    <span className="mono-label">{intern.period}</span>
                  </div>
                  <h3 style={{ fontSize: '1.5rem', fontFamily: 'var(--font-display)' }}>{intern.title}</h3>
                  <p className="mono-label">{intern.organization} · {intern.location}</p>
                  <p style={{ fontSize: '0.88rem' }}>{intern.description}</p>
                  <div className="stack-row" style={{ marginTop: 'auto' }}>{intern.skills.map((s) => <span className="tag" key={s}>{s}</span>)}</div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <section className="section-tight" style={{ paddingBottom: 'clamp(3rem, 5vw, 4.5rem)' }}>
        <div className="panel-dark" style={{ padding: 'clamp(1.75rem, 4vw, 3.25rem)', display: 'grid', gap: '1rem' }}>
          <span className="kicker dark"><span className="dot" /> Forward</span>
          <h2 className="display-md">{p?.aspirations || 'Seeking an entry-level software engineering role where I can build reliable software and grow with an agile team.'}</h2>
          <div><Link to="/projects" className="btn btn-light btn-sm">See what I have built <ArrowRight size={14} /></Link></div>
        </div>
      </section>
    </div>
  )
}

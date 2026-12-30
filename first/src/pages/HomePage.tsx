import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Download, Sparkles } from 'lucide-react'
import { GitHubIcon } from '../components/BrandIcons'
import { useApi } from '../lib/api'
import type { BootstrapData, Certificate, GitHubData, Project, Skill } from '../lib/api'
import { useSeo } from '../lib/seo'
import { accentPalette } from '../data/siteData'
import { ApiErrorState, Magnetic, Reveal, SectionHeading, SkeletonGrid } from '../components/UI'
import { CertificateArtwork, ProjectArtwork } from '../components/Artwork'
import {
  EditorialMaskReveal,
  HorizontalShowcase,
  ParallaxLayer,
  ScrollChapterRail,
  StickyStoryRail,
  VelocityMarquee,
} from '../components/ScrollMotion'
import SceneCanvas from '../components/SceneCanvas'

const CHAPTERS = [
  { id: 'hero', label: 'Intro' },
  { id: 'approach', label: 'Approach' },
  { id: 'work', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'credentials', label: 'Archive' },
  { id: 'journey', label: 'Journey' },
]

const MARQUEE_ITEMS = [
  'Software Engineering',
  'Java & Spring Boot',
  'React & TypeScript',
  'Python & Flask',
  'Node.js & REST APIs',
  'PostgreSQL & MongoDB',
  'AWS & Docker',
  'Applied AI & OpenCV',
  'Power BI & Analytics',
  'Zero Trust Security',
]

function RoleRotator({ roles }: { roles: string[] }) {
  const [index, setIndex] = useState(0)
  useEffect(() => {
    if (roles.length < 2) return
    const id = window.setInterval(() => setIndex((i) => (i + 1) % roles.length), 2800)
    return () => window.clearInterval(id)
  }, [roles.length])
  return (
    <div className="role-line" aria-live="off">
      <span className="role-prefix">Currently exploring</span>
      <span className="role-word">{roles[index] || 'Software Developer'}</span>
    </div>
  )
}

export default function HomePage() {
  useSeo(
    'Vishal R. — Beyond the Interface',
    'Building ideas. Engineering experiences. Exploring possibilities. Verified projects, real certificates and interactive 3D experiences.',
    '/',
  )
  const bootstrap = useApi<BootstrapData>('/public/bootstrap', [])
  const projects = useApi<{ items: Project[] }>('/public/projects', [])
  const certificates = useApi<{ items: Certificate[] }>('/public/certificates', [])
  const skills = useApi<{ items: Skill[] }>('/public/skills', [])
  const github = useApi<GitHubData>('/public/github', [])

  const profile = bootstrap.data?.profile
  const featuredProjects = useMemo(
    () => (projects.data?.items || []).filter((p) => p.featured),
    [projects.data],
  )
  const featuredCertificates = useMemo(
    () => (certificates.data?.items || []).filter((c) => c.featured).slice(0, 6),
    [certificates.data],
  )
  const skillCategories = useMemo(() => {
    const map = new Map<string, string[]>()
    for (const s of skills.data?.items || []) {
      map.set(s.category, [...(map.get(s.category) || []), s.name])
    }
    return [...map.entries()]
  }, [skills.data])

  const langBreakdown = useMemo(() => {
    const counts = new Map<string, number>()
    for (const repo of github.data?.repos || []) {
      if (!repo.language) continue
      counts.set(repo.language, (counts.get(repo.language) || 0) + 1)
    }
    const entries = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
    const total = entries.reduce((sum, [, n]) => sum + n, 0)
    return entries.map(([lang, count], i) => ({
      lang,
      count,
      pct: total ? Math.round((count / total) * 100) : 0,
      color: accentPalette[i % accentPalette.length],
    }))
  }, [github.data])

  return (
    <>
      <ScrollChapterRail chapters={CHAPTERS} />

      {/* 01 — HERO */}
      <div className="container" id="hero">
        <section className="hero" aria-labelledby="hero-title">
          <div>
            <div className="hero-index"><span>01 / PORTFOLIO — 2026</span></div>
            <span className="eyebrow"><Sparkles size={13} /> Beyond the Interface</span>
            <EditorialMaskReveal>
              <h1 id="hero-title" className="display-xl" style={{ marginTop: '0.75rem' }}>
                VISHAL R.
                <span className="hero-sub">Building ideas.<br />Engineering experiences.<br />Exploring possibilities.</span>
              </h1>
            </EditorialMaskReveal>
            <RoleRotator roles={profile?.roles || ['Software Developer', 'Full-Stack Developer', 'AI Explorer', 'Cloud Technology Enthusiast']} />
            <p className="lead hero-lead">
              {profile?.intro || 'B.Tech (Honors) in Computer Science and Business Systems graduate (2026) building full-stack applications, backend APIs, secure access systems, and applied AI experiments.'}
            </p>
            <div className="hero-actions">
              <Magnetic>
                <a className="btn btn-primary" href={profile?.resumeUrl || '/resume/Vishal_Resume.pdf'} download>
                  Download Resume <Download size={15} />
                </a>
              </Magnetic>
              <Magnetic><Link className="btn btn-outline" to="/projects">Explore Projects <ArrowRight size={15} /></Link></Magnetic>
              <Link className="btn btn-outline" to="/contact">Contact Me <ArrowUpRight size={15} /></Link>
            </div>
            <div className="hero-facts" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(115px, 1fr))' }}>
              <div className="hero-fact"><strong>2026</strong><span>B.Tech (Honors) CSBS</span></div>
              <div className="hero-fact"><strong>2</strong><span>Completed internships</span></div>
              <div className="hero-fact"><strong>{bootstrap.data?.counts.certificates ?? '12'}</strong><span>Verified certificates</span></div>
              <div className="hero-fact"><strong>{github.data?.profile?.publicRepos ?? '16'}</strong><span>Public GitHub repos</span></div>
            </div>
            <div className="scroll-cue"><span>Scroll to explore</span><span className="line" /></div>
          </div>

          <ParallaxLayer offset={24} className="hero-visual">
            <div className="core-frame">
              <div className="core-tag"><span className="dot" /> THE DIGITAL CORE</div>
              <div className="core-chip top-right">Java · React · Python · AWS</div>
              <div className="core-chip bottom-left">Interactive Engineering Sculpture</div>
              <SceneCanvas scene="core" minHeight={440} />
              <div className="core-coord">INTERACTIVE 3D<br />DRAG OR MOVE CURSOR</div>
            </div>
          </ParallaxLayer>
        </section>
      </div>

      <VelocityMarquee items={MARQUEE_ITEMS} />

      {/* 02 — STICKY STORYTELLING APPROACH */}
      <div className="container" id="approach">
        <section className="section">
          <StickyStoryRail
            kicker="02 / Engineering Approach"
            title={<>A fresher builder with a <span className="editorial">systems-first</span> mindset.</>}
            description="My work sits where backend engineering, thoughtful interfaces, and applied AI meet. Every claim, project scope, and credential in this portfolio is verified."
            action={<Link to="/about" className="text-link">Read my full story <ArrowRight size={15} /></Link>}
          >
            <Reveal>
              <article className="story-card">
                <span className="story-card-index" style={{ color: 'var(--blue)' }}>01 / ARCHITECTURE</span>
                <h3>Readable structure before clever shortcuts.</h3>
                <p className="body-copy" style={{ fontSize: '0.92rem' }}>
                  From modular Spring Boot services in RECALLMAP to JWT & RBAC enforcement in Zero Trust Network Access, I focus on clear boundaries, reliable data models, and maintainable code.
                </p>
              </article>
            </Reveal>
            <Reveal delay={0.06}>
              <article className="story-card">
                <span className="story-card-index" style={{ color: 'var(--violet)' }}>02 / FULL-STACK CRAFT</span>
                <h3>Interfaces that serve real workflows.</h3>
                <p className="body-copy" style={{ fontSize: '0.92rem' }}>
                  Using React, Next.js, TypeScript, Node.js, and SQL/NoSQL databases, I build end-to-end applications — focusing on responsive design, accessibility, validation, and smooth interaction.
                </p>
              </article>
            </Reveal>
            <Reveal delay={0.12}>
              <article className="story-card">
                <span className="story-card-index" style={{ color: 'var(--turquoise)' }}>03 / APPLIED AI & CLOUD</span>
                <h3>Practical curiosity, honest scope.</h3>
                <p className="body-copy" style={{ fontSize: '0.92rem' }}>
                  With hands-on AWS/Docker internship exposure, Python data automation on 10,000+ records, and Gemini/TensorFlow projects, I love learning new technologies and stating honestly what is complete vs in progress.
                </p>
              </article>
            </Reveal>
            {(profile?.interests || []).length > 0 && (
              <Reveal delay={0.16}>
                <div className="panel" style={{ padding: '1.35rem 1.75rem' }}>
                  <span className="mono-label">Current focus areas</span>
                  <div className="stack-row" style={{ marginTop: '0.85rem' }}>
                    {(profile?.interests || []).map((item) => (
                      <span className="tag" key={item} style={{ whiteSpace: 'normal' }}>{item}</span>
                    ))}
                  </div>
                </div>
              </Reveal>
            )}
          </StickyStoryRail>
        </section>
      </div>

      {/* 03 — HORIZONTAL SCROLLING PROJECTS GALLERY (DARK BAND) */}
      <section className="band-dark" id="work" aria-label="Featured Projects">
        {projects.error ? (
          <div className="container section">
            <ApiErrorState message={projects.error} onRetry={projects.reload} />
          </div>
        ) : featuredProjects.length > 0 ? (
          <HorizontalShowcase
            header={
              <div>
                <span className="kicker dark"><span className="dot" /> 03 / Featured Projects</span>
                <h2 className="display-md" style={{ marginTop: '0.75rem' }}>
                  Selected engineering <span className="editorial" style={{ color: '#CBBBA0' }}>work.</span>
                </h2>
                <p style={{ marginTop: '0.6rem', color: 'rgba(245,241,232,0.68)', maxWidth: '52ch', fontSize: '0.94rem' }}>
                  Scroll to glide through {featuredProjects.length} featured case studies — real repositories, architecture diagrams, and honest scope.
                </p>
              </div>
            }
            items={featuredProjects}
            renderCard={(project) => (
              <Link
                to={`/projects/${project.slug}`}
                className="card card-hover card-dark"
                style={{ '--accent': project.accent } as React.CSSProperties}
              >
                <ProjectArtwork visual={project.visual} title={project.title} accent={project.accent} dark />
                <div className="card-meta">
                  <span className="mono-label">{project.category}</span>
                  <span className="tag tag-blue">Case Study</span>
                </div>
                <h3>{project.title}</h3>
                <p style={{ fontSize: '0.88rem' }}>{project.summary}</p>
                <div className="stack-row">
                  {project.stack.slice(0, 4).map((s) => <span className="tag" key={s}>{s}</span>)}
                </div>
                <div className="card-footer">
                  <span className="text-link">Inspect case study <ArrowRight size={14} /></span>
                </div>
              </Link>
            )}
          />
        ) : (
          <div className="container section">
            <SkeletonGrid count={3} height={360} />
          </div>
        )}
        <div className="container" style={{ paddingBottom: '2.5rem', display: 'flex', justifyContent: 'flex-end' }}>
          <Link to="/projects" className="btn btn-light btn-sm">View all {projects.data?.items.length ?? 7} case studies <ArrowRight size={14} /></Link>
        </div>
      </section>

      {/* 04 — TECHNICAL EXPERTISE (ALL 9 DOMAINS, 3x3 BALANCED) */}
      <div className="container" id="skills">
        <section className="section">
          <SectionHeading
            kicker="04 / Technical Expertise"
            title="A universe of connected disciplines."
            description="Every domain documented with honest proficiency labels — practiced, working knowledge, and exploring."
            aside={<Link to="/skills" className="text-link">Open Technology Universe <ArrowRight size={15} /></Link>}
            narrow={false}
          />
          {skills.error ? (
            <ApiErrorState message={skills.error} onRetry={skills.reload} />
          ) : skills.loading ? (
            <SkeletonGrid count={6} height={150} />
          ) : (
            <div className="skills-bento">
              {skillCategories.map(([category, items], i) => (
                <Reveal key={category} delay={Math.min(i * 0.04, 0.24)}>
                  <Link
                    to={`/skills?category=${encodeURIComponent(category)}`}
                    className="panel card-hover skills-bento-card"
                    style={{ '--accent': accentPalette[i % accentPalette.length] } as React.CSSProperties}
                  >
                    <div className="card-meta" style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="mono-label" style={{ color: accentPalette[i % accentPalette.length] }}>
                        {String(i + 1).padStart(2, '0')} / {category}
                      </span>
                      <span className="mono-label">{items.length}</span>
                    </div>
                    <div className="stack-row">
                      {items.map((name) => <span key={name} className="tag">{name}</span>)}
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* 05 — THE KNOWLEDGE ARCHIVE (WARM BEIGE BAND, 3x2 BALANCED) */}
      <section className="band-beige" id="credentials">
        <div className="container section">
          <SectionHeading
            kicker="05 / The Knowledge Archive"
            title="Verified credentials, actual documents."
            description="Open any certificate to inspect the real PDF document, credential ID, and issuing organization."
            aside={<Link to="/certificates" className="text-link">Open all {certificates.data?.items.length ?? 12} PDFs <ArrowRight size={15} /></Link>}
            narrow={false}
          />
          {certificates.error ? (
            <ApiErrorState message={certificates.error} onRetry={certificates.reload} />
          ) : certificates.loading ? (
            <SkeletonGrid count={6} height={300} />
          ) : (
            <div className="grid-3">
              {featuredCertificates.map((cert, i) => (
                <Reveal key={cert.id} delay={Math.min(i * 0.05, 0.25)}>
                  <Link
                    to={`/certificates?highlight=${cert.slug}`}
                    className="cert-tile card card-hover"
                    style={{ '--accent': accentPalette[i % accentPalette.length] } as React.CSSProperties}
                  >
                    <CertificateArtwork
                      issuer={cert.issuer}
                      title={cert.title}
                      issueDate={cert.issueDate}
                      fileType={cert.fileType}
                      credentialId={cert.credentialId}
                    />
                    <span className="mono-label">{cert.category}</span>
                    <h3 style={{ fontSize: '1.28rem' }}>{cert.title}</h3>
                    <p style={{ fontSize: '0.82rem' }}>{cert.issuer}{cert.issueDate ? ` · ${cert.issueDate}` : ''}</p>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 06 — JOURNEY & LIVE GITHUB */}
      <div className="container" id="journey">
        <section className="section">
          <div className="asymmetric">
            <div>
              <SectionHeading kicker="06 / Education & Journey" title="From curiosity to engineering craft." />
              <div className="timeline">
                {[
                  { period: '2022 — 2026', title: 'B.Tech (Honors), CSBS', body: 'R.M.K. Engineering College · CGPA 7.72/10' },
                  { period: 'Jun — Jul 2024', title: 'Cloud Computing Intern', body: 'Nexgen Technology, Pondicherry · AWS & Docker' },
                  { period: 'Sep 2025', title: 'Power BI Virtual Internship', body: 'NoviTech R&D Pvt Ltd · 21-day dashboard program' },
                  { period: 'Sep — Oct 2025', title: 'Data Analytics Intern', body: 'NoviTech R&D Pvt Ltd · Python automation on 10,000+ records' },
                ].map((item) => (
                  <div className="timeline-item" key={item.title} style={{ marginBottom: '1.5rem' }}>
                    <div className="timeline-header">
                      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>{item.title}</h3>
                      <span className="mono-label">{item.period}</span>
                    </div>
                    <p className="body-copy" style={{ marginTop: '0.3rem', fontSize: '0.88rem' }}>{item.body}</p>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
                <Link to="/journey" className="text-link">Full journey <ArrowRight size={15} /></Link>
                <Link to="/achievements" className="text-link">Achievements <ArrowRight size={15} /></Link>
              </div>
            </div>

            <div className="panel-dark" style={{ padding: 'clamp(1.5rem, 3vw, 2.5rem)' }}>
              <span className="kicker dark"><span className="dot" /> GitHub Showcase</span>
              <h3 className="display-md" style={{ marginTop: '0.85rem' }}>Open repositories, real activity.</h3>
              <p style={{ color: 'rgba(245,241,232,0.7)', marginTop: '0.75rem', fontSize: '0.9rem' }}>
                {github.data?.profile?.bio || 'Learning beyond tutorials. Building beyond expectations.'}
              </p>

              {langBreakdown.length > 0 && (
                <div className="lang-bars">
                  <div className="lang-track" aria-label="Repository language distribution">
                    {langBreakdown.map((item) => (
                      <div key={item.lang} style={{ width: `${item.pct}%`, background: item.color }} title={`${item.lang}: ${item.count}`} />
                    ))}
                  </div>
                  <div className="lang-legend">
                    {langBreakdown.map((item) => (
                      <span key={item.lang}><i style={{ background: item.color }} />{item.lang} {item.pct}%</span>
                    ))}
                  </div>
                </div>
              )}

              {github.data?.repos?.length ? (
                <ul style={{ marginTop: '1.5rem', display: 'grid', gap: '0.7rem' }}>
                  {github.data.repos.slice(0, 5).map((repo) => (
                    <li key={repo.name} style={{ borderBottom: '1px solid rgba(245,241,232,0.14)', paddingBottom: '0.7rem' }}>
                      <a href={repo.htmlUrl} target="_blank" rel="noreferrer" style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'center' }}>
                        <strong style={{ fontSize: '0.88rem' }}>{repo.name}</strong>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.72rem', color: 'rgba(245,241,232,0.62)' }}>
                          {repo.language || 'Mixed'} <ArrowUpRight size={13} />
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p style={{ color: 'rgba(245,241,232,0.62)', marginTop: '1.25rem', fontSize: '0.85rem' }}>
                  {github.loading ? 'Loading live GitHub data…' : 'GitHub data is temporarily unavailable. Visit the profile link below.'}
                </p>
              )}
              <a className="btn btn-light btn-sm" style={{ marginTop: '1.5rem' }} href="https://github.com/vishalr-codes" target="_blank" rel="noreferrer">
                <GitHubIcon width={15} height={15} /> View profile
              </a>
            </div>
          </div>
        </section>

        {/* CLOSING CTA */}
        <section className="section-tight" style={{ paddingBottom: 'clamp(3rem, 5vw, 4.5rem)' }}>
          <div className="panel-dark" style={{ padding: 'clamp(2rem, 4.5vw, 3.75rem)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
            <div>
              <span className="kicker dark"><span className="dot" /> Next step</span>
              <h2 className="display-lg" style={{ marginTop: '0.6rem' }}>
                Let&apos;s build something<br />
                <span className="editorial" style={{ color: '#CBBBA0' }}>meaningful.</span>
              </h2>
              <p style={{ marginTop: '0.75rem', color: 'rgba(245,241,232,0.68)', fontSize: '0.92rem' }}>
                {profile?.availability || 'Open to entry-level software engineering opportunities.'}
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              <Magnetic><Link to="/contact" className="btn btn-light">Start a conversation <ArrowUpRight size={15} /></Link></Magnetic>
              <a className="btn btn-outline" style={{ color: 'var(--cream)', borderColor: 'rgba(245,241,232,0.28)' }} href={profile?.resumeUrl || '/resume/Vishal_Resume.pdf'} download>
                Resume PDF <Download size={14} />
              </a>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}

import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ArrowUp, ArrowUpRight, Menu, X } from 'lucide-react'
import { navigation } from '../data/siteData'
import { prefersCoarsePointer, prefersReducedMotion } from '../lib/webgl'
import { useApi } from '../lib/api'
import type { BootstrapData } from '../lib/api'
import { ErrorBoundary, Magnetic, ScrollToTop } from './UI'

function CustomCursor() {
  const [pos, setPos] = useState({ x: -100, y: -100 })
  const [hot, setHot] = useState(false)
  const [enabled] = useState(() => typeof window !== 'undefined' && !prefersCoarsePointer() && !prefersReducedMotion())

  useEffect(() => {
    if (!enabled) return
    const move = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY })
      setHot(Boolean((e.target as HTMLElement)?.closest('a, button, .card-hover, .cert-tile, input, textarea, select')))
    }
    window.addEventListener('mousemove', move)
    return () => window.removeEventListener('mousemove', move)
  }, [enabled])
  if (!enabled) return null
  return <div className={`custom-cursor ${hot ? 'hot' : ''}`} style={{ left: pos.x, top: pos.y }} aria-hidden="true" />
}

function ScrollProgress() {
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setWidth(max > 0 ? (window.scrollY / max) * 100 : 0)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return <div className="progress-bar" style={{ width: `${width}%` }} aria-hidden="true" />
}

function Footer({ data }: { data: BootstrapData | null }) {
  const profile = data?.profile
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div>
            <span className="kicker dark"><span className="dot" style={{ background: 'var(--blue)' }} /> Beyond the Interface</span>
            <h2 className="display-md">Build thoughtfully.<br /><span className="editorial">Learn continuously.</span></h2>
            <p style={{ marginTop: '1.25rem', maxWidth: '42ch', color: 'rgba(245,241,232,0.68)', fontSize: '0.9rem' }}>
              {profile?.headline || 'Building ideas. Engineering experiences. Exploring possibilities.'}
            </p>
            {profile?.resumeUrl && (
              <a className="btn btn-light btn-sm" style={{ marginTop: '1.5rem' }} href={profile.resumeUrl} download>
                Download Resume <ArrowUpRight size={14} />
              </a>
            )}
          </div>
          <div className="footer-col">
            <h4>Explore</h4>
            <ul>
              {navigation.map((item) => <li key={item.path}><Link to={item.path}>{item.label}</Link></li>)}
            </ul>
          </div>
          <div className="footer-col">
            <h4>Connect</h4>
            <ul>
              <li><a href={`mailto:${profile?.email || 'vishalr0585@gmail.com'}`}>{profile?.email || 'vishalr0585@gmail.com'}</a></li>
              <li><a href={profile?.linkedin || 'https://linkedin.com/in/vishalr-codes'} target="_blank" rel="noreferrer">LinkedIn ↗</a></li>
              <li><a href={profile?.github || 'https://github.com/vishalr-codes'} target="_blank" rel="noreferrer">GitHub ↗</a></li>
              <li><Link to="/admin" style={{ opacity: 0.65 }}>CMS Admin</Link></li>
            </ul>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })}
              style={{ marginTop: '1.25rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: 'none', border: '1px solid rgba(245,241,232,0.2)', color: 'var(--cream)', padding: '0.42rem 0.75rem', fontSize: '0.7rem', fontFamily: 'var(--font-mono)', letterSpacing: '0.1em', textTransform: 'uppercase' }}
            >
              <ArrowUp size={13} /> Back to top
            </button>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} VISHAL R. · ALL CONTENT VERIFIED</span>
          <span>B.TECH (HONORS) CSBS · RMK ENGINEERING COLLEGE · 2026</span>
        </div>
      </div>
    </footer>
  )
}

export default function Layout({ children }: { children: ReactNode }) {
  const [drawer, setDrawer] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const { data } = useApi<BootstrapData>('/public/bootstrap', [])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = drawer ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [drawer])

  return (
    <div className="shell">
      <ScrollToTop />
      <ScrollProgress />
      <CustomCursor />
      <div className="ambient" aria-hidden="true" />

      <header className={`topbar ${scrolled ? 'scrolled' : ''}`}>
        <Link to="/" className="brand" aria-label="Vishal R. — Home">
          <span className="brand-mark">V</span>
          <span>VISHAL R.<small>Beyond the Interface</small></span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {navigation.map((item) => (
            <NavLink key={item.path} to={item.path} end={item.path === '/'}
              className={({ isActive }) => (isActive ? 'active' : '')}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          <Magnetic><Link to="/contact" className="btn btn-primary btn-sm">Let&apos;s Talk <ArrowUpRight size={14} /></Link></Magnetic>
          <button className="icon-btn menu-btn" aria-label={drawer ? 'Close menu' : 'Open menu'} aria-expanded={drawer} onClick={() => setDrawer((v) => !v)}>
            {drawer ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {drawer && (
          <>
            <motion.div className="drawer-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} />
            <motion.aside className="drawer" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 280 }} aria-label="Mobile navigation">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="mono-label">Navigation</span>
                <button className="icon-btn" aria-label="Close menu" onClick={() => setDrawer(false)}><X size={18} /></button>
              </div>
              <nav>
                {navigation.map((item, i) => (
                  <NavLink key={item.path} to={item.path} end={item.path === '/'}
                    className={({ isActive }) => (isActive ? 'active' : '')}
                    onClick={() => setDrawer(false)}>
                    <span>{item.label}</span>
                    <small className="mono-label">0{i + 1}</small>
                  </NavLink>
                ))}
              </nav>
              <div style={{ marginTop: 'auto', display: 'grid', gap: '0.75rem' }}>
                <Link to="/contact" className="btn btn-outline" onClick={() => setDrawer(false)}>Contact Me</Link>
                <a className="btn btn-primary" href={data?.profile.resumeUrl || '/resume/Vishal_Resume.pdf'} download onClick={() => setDrawer(false)}>Download Resume</a>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main id="main-content">
        <ErrorBoundary>
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={prefersReducedMotion() ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion() ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </ErrorBoundary>
      </main>

      <Footer data={data} />
    </div>
  )
}

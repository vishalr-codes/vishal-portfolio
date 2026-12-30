import { Component, Suspense, useEffect, useRef, useState } from 'react'
import type { ErrorInfo, ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronRight, X } from 'lucide-react'
import { hasWebGL, prefersReducedMotion } from '../lib/webgl'

/* ---------- Error boundary ---------- */
interface BoundaryState { hasError: boolean; message: string }
export class ErrorBoundary extends Component<{ children: ReactNode; fallback?: ReactNode }, BoundaryState> {
  state: BoundaryState = { hasError: false, message: '' }
  static getDerivedStateFromError(error: Error): BoundaryState {
    return { hasError: true, message: error.message }
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack)
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <div className="panel" style={{ padding: '2rem', textAlign: 'center' }}>
          <p className="mono-label">Something interrupted this experience</p>
          <p className="body-copy" style={{ marginTop: '0.5rem' }}>{this.state.message}</p>
          <button className="btn btn-outline btn-sm" style={{ marginTop: '1rem' }} onClick={() => this.setState({ hasError: false })}>
            Try again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

/* ---------- Scroll & hash reset ---------- */
export function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1))
      if (target) {
        window.setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120)
        return
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname, hash])
  return null
}

/* ---------- Inline API error / retry ---------- */
export function ApiErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="panel" style={{ padding: '1.75rem', borderLeft: '3px solid var(--coral)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }} role="alert">
      <div>
        <span className="mono-label" style={{ color: '#A94236' }}>Unable to load live data</span>
        <p className="body-copy" style={{ fontSize: '0.88rem', marginTop: '0.25rem' }}>{message}</p>
      </div>
      {onRetry && <button type="button" className="btn btn-outline btn-sm" onClick={onRetry}>Retry</button>}
    </div>
  )
}

/* ---------- Reveal ---------- */
export function Reveal({ children, delay = 0, className = '', y = 24 }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  const reduced = prefersReducedMotion()
  if (reduced) return <div className={className}>{children}</div>
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

/* ---------- Magnetic wrapper ---------- */
export function Magnetic({ children, strength = 0.18 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion() || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const x = (e.clientX - rect.left - rect.width / 2) * strength
    const y = (e.clientY - rect.top - rect.height / 2) * strength
    ref.current.style.transform = `translate(${x}px, ${y}px)`
  }
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = 'translate(0px, 0px)'
  }
  return <div ref={ref} onMouseMove={onMove} onMouseLeave={onLeave} style={{ display: 'inline-block', transition: 'transform 0.25s var(--ease-out)' }}>{children}</div>
}

/* ---------- Section heading ---------- */
export function SectionHeading({ kicker, title, description, aside, narrow = true }: {
  kicker: string; title: string; description?: string; aside?: ReactNode; narrow?: boolean
}) {
  return (
    <header className={`section-header ${narrow ? 'narrow' : 'row-between'}`}>
      <div>
        <span className="kicker"><span className="dot" />{kicker}</span>
        <h2 className="display-md">{title}</h2>
        {description && <p className="lead">{description}</p>}
      </div>
      {aside}
    </header>
  )
}

/* ---------- Breadcrumbs ---------- */
export function Breadcrumbs({ items }: { items: Array<{ label: string; to?: string }> }) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      {items.map((item, i) => (
        <span key={`${item.label}-${i}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
          {i > 0 && <ChevronRight size={11} className="sep" aria-hidden="true" />}
          {item.to ? <Link to={item.to}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}
        </span>
      ))}
    </nav>
  )
}

/* ---------- Loader / Skeleton ---------- */
export function PageLoader({ label = 'Loading experience' }: { label?: string }) {
  return (
    <div className="loading-screen" role="status" aria-live="polite">
      <div className="loader-orbit" />
      <span className="mono-label">{label}</span>
    </div>
  )
}

export function SkeletonGrid({ count = 3, height = 260 }: { count?: number; height?: number }) {
  return (
    <div className="grid-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton" style={{ height }} aria-hidden="true" />
      ))}
    </div>
  )
}

/* ---------- Modal ---------- */
export function Modal({ open, onClose, label, children }: { open: boolean; onClose: () => void; label: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={label} onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      {children}
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        style={{ position: 'fixed', top: '1.25rem', right: '1.25rem', zIndex: 210, width: 42, height: 42, display: 'grid', placeItems: 'center', background: 'var(--cream)', border: '1px solid var(--hairline)' }}
      ><X size={18} /></button>
    </div>
  )
}

/* ---------- 3D Tilt card ---------- */
export function TiltCard({ children, className = '', style }: { children: ReactNode; className?: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null)
  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion() || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    const rx = ((e.clientY - r.top) / r.height - 0.5) * -6
    const ry = ((e.clientX - r.left) / r.width - 0.5) * 6
    ref.current.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`
  }
  const onLeave = () => { if (ref.current) ref.current.style.transform = '' }
  return (
    <div ref={ref} className={className} style={{ ...style, transition: 'transform 0.28s var(--ease-out), box-shadow 0.3s' }} onMouseMove={onMove} onMouseLeave={onLeave}>
      {children}
    </div>
  )
}

/* ---------- Safe lazy 3D Canvas ---------- */
export function SafeScene({ children, fallback, minHeight = 420 }: {
  children: ReactNode; fallback?: ReactNode; minHeight?: number
}) {
  const [webgl] = useState(() => hasWebGL() && !prefersReducedMotion())
  const f = fallback ?? <div className="core-fallback"><div className="core-fallback-orb" /></div>
  if (!webgl) return <div style={{ minHeight, position: 'relative' }}>{f}</div>
  return (
    <ErrorBoundary fallback={f}>
      <Suspense fallback={f}>
        {children}
      </Suspense>
    </ErrorBoundary>
  )
}

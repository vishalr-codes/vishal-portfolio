import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { prefersReducedMotion } from '../lib/webgl'

/* ---------- Masked Editorial Text Reveal ---------- */
export function EditorialMaskReveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  if (prefersReducedMotion()) return <div className={className}>{children}</div>
  return (
    <div style={{ overflow: 'hidden' }} className={className}>
      <motion.div
        initial={{ y: '100%', opacity: 0 }}
        whileInView={{ y: '0%', opacity: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.72, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </div>
  )
}

/* ---------- Scroll-linked Parallax Layer ---------- */
export function ParallaxLayer({
  children,
  offset = 36,
  className = '',
}: {
  children: ReactNode
  offset?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.4 })
  const y = useTransform(smooth, [0, 1], [offset, -offset])

  if (prefersReducedMotion()) return <div className={className}>{children}</div>
  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y, willChange: 'transform' }}>{children}</motion.div>
    </div>
  )
}

/* ---------- Subtle Editorial Velocity Marquee ---------- */
export function VelocityMarquee({ items }: { items: string[] }) {
  const reduced = prefersReducedMotion()
  const doubled = [...items, ...items]
  return (
    <div className="marquee-band" aria-hidden="true">
      <div className={`marquee-track ${reduced ? 'static' : ''}`}>
        {doubled.map((item, i) => (
          <span className="marquee-item" key={`${item}-${i}`}>
            <span>{item}</span>
            <span className="marquee-sep">◆</span>
          </span>
        ))}
      </div>
    </div>
  )
}

/* ---------- Sticky Rail Storytelling ---------- */
export function StickyStoryRail({
  kicker,
  title,
  description,
  action,
  children,
}: {
  kicker: string
  title: ReactNode
  description: string
  action?: ReactNode
  children: ReactNode
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 72%', 'end 38%'],
  })
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 26 })

  return (
    <div ref={containerRef} className="sticky-story">
      <div className="sticky-story-rail">
        <span className="kicker">
          <span className="dot" />
          {kicker}
        </span>
        <h2 className="display-md" style={{ marginTop: '0.85rem' }}>{title}</h2>
        <p className="lead" style={{ marginTop: '1rem', maxWidth: '42ch' }}>{description}</p>
        <div className="story-progress-track" aria-hidden="true">
          <motion.div className="story-progress-fill" style={{ scaleY }} />
        </div>
        {action && <div style={{ marginTop: '1.5rem' }}>{action}</div>}
      </div>
      <div className="sticky-story-content">{children}</div>
    </div>
  )
}

/* ---------- Scroll-driven Horizontal Showcase ---------- */
export function HorizontalShowcase<T extends { slug: string }>({
  header,
  items,
  renderCard,
}: {
  header: ReactNode
  items: T[]
  renderCard: (item: T, index: number) => ReactNode
}) {
  const outerRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 960 && !prefersReducedMotion() : false,
  )
  const [maxShift, setMaxShift] = useState(0)
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    const updateMode = () => setIsDesktop(window.innerWidth >= 960 && !prefersReducedMotion())
    updateMode()
    window.addEventListener('resize', updateMode)
    return () => window.removeEventListener('resize', updateMode)
  }, [])

  useEffect(() => {
    if (!isDesktop) return
    const measure = () => {
      if (!trackRef.current) return
      const parentWidth = trackRef.current.parentElement?.clientWidth || window.innerWidth
      const overflow = Math.max(0, trackRef.current.scrollWidth - parentWidth + 48)
      setMaxShift(overflow)
    }
    measure()
    const timer = window.setTimeout(measure, 180)
    window.addEventListener('resize', measure)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('resize', measure)
    }
  }, [isDesktop, items.length])

  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset: ['start start', 'end end'],
  })
  const smooth = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.45 })
  const x = useTransform(smooth, [0, 1], [0, -maxShift])
  const progressScale = useTransform(smooth, [0, 1], [0.06, 1])

  useEffect(() => {
    if (!isDesktop) return
    return scrollYProgress.on('change', (v) => {
      const idx = Math.min(items.length - 1, Math.max(0, Math.round(v * (items.length - 1))))
      setActiveIndex(idx)
    })
  }, [isDesktop, items.length, scrollYProgress])

  const jumpTo = (index: number) => {
    const clamped = Math.max(0, Math.min(items.length - 1, index))
    setActiveIndex(clamped)
    if (isDesktop && outerRef.current) {
      const rect = outerRef.current.getBoundingClientRect()
      const totalScroll = outerRef.current.offsetHeight - window.innerHeight
      if (totalScroll > 0) {
        const target = window.scrollY + rect.top + (clamped / Math.max(1, items.length - 1)) * totalScroll
        window.scrollTo({ top: target, behavior: 'smooth' })
      }
    } else if (trackRef.current) {
      const child = trackRef.current.children[clamped] as HTMLElement | undefined
      child?.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' })
    }
  }

  const heightStyle = isDesktop && maxShift > 0
    ? { height: `calc(100vh + ${Math.round(maxShift * 0.92)}px)` }
    : undefined

  return (
    <div ref={outerRef} className={`hshow-outer ${isDesktop && maxShift > 0 ? 'pinned' : ''}`} style={heightStyle}>
      <div className="hshow-sticky">
        <div className="container">
          <div className="hshow-head">
            {header}
            <div className="hshow-controls" aria-label="Gallery navigation">
              <span className="mono-label" style={{ color: 'rgba(245,241,232,0.65)' }}>
                0{activeIndex + 1} / 0{items.length}
              </span>
              <button type="button" className="hshow-btn" onClick={() => jumpTo(activeIndex - 1)} disabled={activeIndex === 0} aria-label="Previous project">
                <ArrowLeft size={15} />
              </button>
              <button type="button" className="hshow-btn" onClick={() => jumpTo(activeIndex + 1)} disabled={activeIndex >= items.length - 1} aria-label="Next project">
                <ArrowRight size={15} />
              </button>
            </div>
          </div>

          <div className="hshow-viewport">
            <motion.div
              ref={trackRef}
              className="hshow-track"
              style={isDesktop && maxShift > 0 ? { x, willChange: 'transform' } : undefined}
            >
              {items.map((item, i) => (
                <div className="hshow-slide" key={item.slug}>
                  {renderCard(item, i)}
                </div>
              ))}
            </motion.div>
          </div>

          <div className="hshow-progress-wrap" aria-hidden="true">
            <motion.div
              className="hshow-progress-bar"
              style={isDesktop && maxShift > 0 ? { scaleX: progressScale } : { scaleX: (activeIndex + 1) / Math.max(1, items.length) }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------- Scroll Chapter Progress Rail (Desktop) ---------- */
export interface ChapterItem {
  id: string
  label: string
}

export function ScrollChapterRail({ chapters }: { chapters: ChapterItem[] }) {
  const [active, setActive] = useState(chapters[0]?.id || '')

  useEffect(() => {
    const els = chapters.map((c) => document.getElementById(c.id)).filter(Boolean) as HTMLElement[]
    if (!els.length) return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-25% 0px -45% 0px', threshold: [0.1, 0.35, 0.6] },
    )
    els.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [chapters])

  const go = (id: string) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <nav className="chapter-rail" aria-label="Page sections">
      {chapters.map((chapter) => (
        <button
          key={chapter.id}
          type="button"
          className={`chapter-dot ${active === chapter.id ? 'active' : ''}`}
          onClick={() => go(chapter.id)}
          aria-label={`Jump to ${chapter.label}`}
          aria-current={active === chapter.id ? 'true' : undefined}
        >
          <span className="chapter-tooltip">{chapter.label}</span>
          <span className="chapter-pip" />
        </button>
      ))}
    </nav>
  )
}

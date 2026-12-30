import { useState } from 'react'
import { ArrowUpRight, Box, Cpu, Layers, Orbit, Sparkles, Waves } from 'lucide-react'
import { useSeo } from '../lib/seo'
import { Breadcrumbs, SectionHeading } from '../components/UI'
import { EditorialMaskReveal } from '../components/ScrollMotion'
import SceneCanvas from '../components/SceneCanvas'

const EXPERIMENTS = [
  { id: 'particles', title: 'Particle Field', caption: '900 vertex-colored points arranged in a rotating field.', icon: Sparkles, accent: '#526DFF' },
  { id: 'galaxy', title: 'Spiral Galaxy', caption: 'Logarithmic spiral distribution with color gradients.', icon: Orbit, accent: '#9876D5' },
  { id: 'neural', title: 'Neural Constellation', caption: 'Animated nodes and edges evoking network topology.', icon: Cpu, accent: '#48BDB4' },
  { id: 'geometry', title: 'Material Study', caption: 'Iridescent physical materials and torus-knot geometry.', icon: Box, accent: '#D3A65C' },
  { id: 'architecture', title: 'Layered Systems', caption: 'Translucent stacked planes with structural columns.', icon: Layers, accent: '#D77C71' },
  { id: 'shader', title: 'Iridescent Surface', caption: 'Transmission, clearcoat and interference-inspired shading.', icon: Waves, accent: '#526DFF' },
]

export default function LabPage() {
  useSeo('Interactive Lab', 'A digital playground of real-time 3D WebGL experiments built with Three.js and React Three Fiber.', '/lab')
  const [active, setActive] = useState(EXPERIMENTS[0].id)
  const current = EXPERIMENTS.find((e) => e.id === active) || EXPERIMENTS[0]

  return (
    <div className="container page-shell" style={{ paddingBottom: 'clamp(3rem, 5vw, 4.5rem)' }}>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Lab' }]} />
      <header className="page-masthead">
        <span className="eyebrow"><span className="dot" /> 08 / Digital Playground</span>
        <EditorialMaskReveal>
          <h1 className="display-lg">The <span className="editorial">lab.</span></h1>
        </EditorialMaskReveal>
        <p className="lead">A sandbox for real-time geometry, light and interaction. Every scene is rendered live with Three.js — with automatic 2D fallbacks for reduced motion, mobile performance or missing WebGL.</p>
      </header>

      <div className="core-frame" style={{ minHeight: 460, marginBottom: '2.25rem' }}>
        <div className="core-tag"><span className="dot" /> LIVE EXPERIMENT · {current.title.toUpperCase()}</div>
        <div className="core-chip top-right">REACT THREE FIBER · WEBGL</div>
        <SceneCanvas scene="lab" experiment={active} minHeight={460} />
        <div className="core-coord">DRAG TO ORBIT · SELECT EXPERIMENT BELOW</div>
      </div>

      <section className="section-tight">
        <SectionHeading kicker="Experiments" title="Choose a scene." description="Six distinct procedural compositions — no external 3D assets, all generated in code." />
        <div className="grid-3">
          {EXPERIMENTS.map((exp, i) => {
            const Icon = exp.icon
            return (
              <button
                key={exp.id}
                type="button"
                className={`card card-hover ${active === exp.id ? 'selected' : ''}`}
                onClick={() => setActive(exp.id)}
                style={{ '--accent': exp.accent, textAlign: 'left', borderColor: active === exp.id ? 'var(--charcoal)' : undefined } as React.CSSProperties}
              >
                <div className="card-meta"><span className="mono-label">0{i + 1}</span><Icon size={18} color={exp.accent} /></div>
                <h3 style={{ fontSize: '1.45rem' }}>{exp.title}</h3>
                <p style={{ fontSize: '0.85rem' }}>{exp.caption}</p>
                <div className="card-footer"><span className="text-link">{active === exp.id ? 'Rendering now' : 'Render scene'} <ArrowUpRight size={13} /></span></div>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}

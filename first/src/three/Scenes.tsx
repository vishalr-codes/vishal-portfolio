import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float, Line } from '@react-three/drei'
import * as THREE from 'three'
import { hash01 } from '../lib/random'

const PALETTE = ['#526DFF', '#9876D5', '#D3A65C', '#48BDB4', '#D77C71']

export default function ScenesSwitch(props: {
  kind: 'archive' | 'universe' | 'project' | 'lab'
  activeCategory?: string
  visual?: string
  experiment?: string
}) {
  if (props.kind === 'archive') return <KnowledgeArchive3D />
  if (props.kind === 'universe') return <TechUniverse3D activeCategory={props.activeCategory} />
  if (props.kind === 'project') return <ProjectWorld3D visual={props.visual} />
  return <LabScene experiment={props.experiment || 'particles'} />
}

/* ---------- SIGNATURE MODEL 2: THE KNOWLEDGE ARCHIVE ---------- */
export function KnowledgeArchive3D() {
  const room = useRef<THREE.Group>(null)
  useFrame((state, delta) => {
    if (room.current) {
      room.current.rotation.y += (state.pointer.x * 0.24 - room.current.rotation.y) * Math.min(1, delta * 2)
      room.current.rotation.x += (-state.pointer.y * 0.08 - room.current.rotation.x) * Math.min(1, delta * 2)
    }
  })

  return (
    <>
      <color attach="background" args={['#E6DDCF']} />
      <ambientLight intensity={1.15} />
      <directionalLight position={[3, 6, 5]} intensity={1.4} color="#fff4e0" />
      <pointLight position={[-3, 2, 3]} intensity={16} color="#D3A65C" />
      <pointLight position={[3, -1, 2]} intensity={10} color="#526DFF" />

      <group ref={room}>
        {/* Architectural gallery shell */}
        <mesh position={[0, 0, -3.2]}>
          <planeGeometry args={[12, 7]} />
          <meshStandardMaterial color="#F5F1E8" roughness={0.9} />
        </mesh>
        <mesh position={[0, -2.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[12, 9]} />
          <meshStandardMaterial color="#CBBBA0" roughness={0.6} metalness={0.1} />
        </mesh>
        <mesh position={[-4.6, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[9, 7]} />
          <meshStandardMaterial color="#E6DDCF" roughness={0.85} />
        </mesh>
        <mesh position={[4.6, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[9, 7]} />
          <meshStandardMaterial color="#E6DDCF" roughness={0.85} />
        </mesh>

        {/* Dark metallic structural columns */}
        {[-3.6, 3.6].map((x) => (
          <mesh key={x} position={[x, 0, -2.6]}>
            <boxGeometry args={[0.16, 5.6, 0.16]} />
            <meshStandardMaterial color="#1C1C1C" metalness={0.85} roughness={0.28} />
          </mesh>
        ))}

        {/* Floating certificate frames */}
        {[
          { pos: [-2.0, 0.65, -1.8] as [number, number, number], rot: 0.12, accent: '#526DFF' },
          { pos: [0.1, 1.05, -2.2] as [number, number, number], rot: -0.05, accent: '#D3A65C' },
          { pos: [2.15, 0.55, -1.6] as [number, number, number], rot: -0.14, accent: '#48BDB4' },
          { pos: [-1.0, -0.85, -0.8] as [number, number, number], rot: 0.08, accent: '#9876D5' },
          { pos: [1.25, -0.8, -0.6] as [number, number, number], rot: -0.09, accent: '#D77C71' },
        ].map((frame, i) => (
          <Float key={i} speed={1.2 + i * 0.15} floatIntensity={0.18} rotationIntensity={0.1}>
            <group position={frame.pos} rotation={[0, frame.rot, 0]}>
              <mesh>
                <boxGeometry args={[1.42, 1.0, 0.055]} />
                <meshStandardMaterial color="#1C1C1C" metalness={0.75} roughness={0.3} />
              </mesh>
              <mesh position={[0, 0, 0.033]}>
                <planeGeometry args={[1.26, 0.84]} />
                <meshPhysicalMaterial color="#FBF8F1" roughness={0.4} transmission={0.35} thickness={0.1} />
              </mesh>
              <mesh position={[0, 0.18, 0.036]}>
                <planeGeometry args={[0.7, 0.045]} />
                <meshBasicMaterial color={frame.accent} />
              </mesh>
              <mesh position={[-0.14, 0.02, 0.036]}>
                <planeGeometry args={[0.86, 0.022]} />
                <meshBasicMaterial color="#CBBBA0" />
              </mesh>
              <mesh position={[-0.22, -0.1, 0.036]}>
                <planeGeometry args={[0.7, 0.022]} />
                <meshBasicMaterial color="#CBBBA0" />
              </mesh>
              <mesh position={[0.45, -0.26, 0.036]}>
                <circleGeometry args={[0.075, 24]} />
                <meshBasicMaterial color={frame.accent} />
              </mesh>
            </group>
          </Float>
        ))}

        {/* Glass display panels */}
        {[-1.1, 1.1].map((x) => (
          <mesh key={x} position={[x, -0.35, 1.1]}>
            <boxGeometry args={[1.6, 2.3, 0.03]} />
            <meshPhysicalMaterial color="#ffffff" transparent opacity={0.18} roughness={0.05} transmission={0.9} thickness={0.2} />
          </mesh>
        ))}
      </group>
    </>
  )
}

/* ---------- SIGNATURE MODEL 3: TECHNOLOGY UNIVERSE ---------- */
export function TechUniverse3D({ activeCategory = '' }: { activeCategory?: string }) {
  const group = useRef<THREE.Group>(null)
  const categories = useMemo(() => [
    'Programming Languages', 'Frontend', 'Backend', 'Databases',
    'Cloud', 'Artificial Intelligence', 'Data Analytics', 'DevOps', 'Tools',
  ], [])
  const nodes = useMemo(() => categories.map((name, i) => {
    const angle = (i / categories.length) * Math.PI * 2
    const radius = i % 2 === 0 ? 2.2 : 1.55
    return {
      name,
      pos: [Math.cos(angle) * radius, Math.sin(angle * 1.5) * 1.15, Math.sin(angle) * radius * 0.65] as [number, number, number],
      color: PALETTE[i % PALETTE.length],
    }
  }), [categories])

  useFrame((state, delta) => {
    if (group.current) {
      group.current.rotation.y += delta * 0.12
      group.current.rotation.x += (state.pointer.y * 0.15 - group.current.rotation.x) * Math.min(1, delta * 1.5)
    }
  })

  return (
    <>
      <ambientLight intensity={0.9} />
      <pointLight position={[3, 4, 4]} intensity={20} color="#526DFF" />
      <pointLight position={[-3, -2, 2]} intensity={14} color="#D3A65C" />
      <group ref={group}>
        <mesh>
          <sphereGeometry args={[0.36, 24, 24]} />
          <meshPhysicalMaterial color="#1C1C1C" metalness={0.9} roughness={0.2} iridescence={0.8} />
        </mesh>
        {nodes.map((node, i) => {
          const active = !activeCategory || activeCategory === node.name
          return (
            <group key={node.name} position={node.pos}>
              <Float speed={1.4 + i * 0.1} floatIntensity={0.2}>
                <mesh>
                  <icosahedronGeometry args={[active ? 0.28 : 0.17, 1]} />
                  <meshStandardMaterial color={node.color} emissive={node.color} emissiveIntensity={active ? 0.75 : 0.2} metalness={0.5} roughness={0.2} />
                </mesh>
                <mesh>
                  <sphereGeometry args={[0.42, 16, 16]} />
                  <meshBasicMaterial color={node.color} wireframe transparent opacity={active ? 0.28 : 0.08} />
                </mesh>
              </Float>
              <Line points={[[0, 0, 0], [-node.pos[0], -node.pos[1], -node.pos[2]]]} color={node.color} lineWidth={active ? 1.2 : 0.4} transparent opacity={active ? 0.55 : 0.12} />
            </group>
          )
        })}
        {nodes.map((a, i) => nodes.slice(i + 1).map((b, j) => (
          <Line key={`${i}-${j}`} points={[a.pos, b.pos]} color="#CBBBA0" lineWidth={0.35} transparent opacity={0.18} />
        )))}
      </group>
    </>
  )
}

/* ---------- SIGNATURE MODEL 4: PROJECT WORLDS ---------- */
export function ProjectWorld3D({ visual = 'core' }: { visual?: string }) {
  const root = useRef<THREE.Group>(null)
  useFrame((state, delta) => {
    if (root.current) {
      root.current.rotation.y += delta * 0.18
      root.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.12 + state.pointer.y * 0.15
    }
  })
  const color = PALETTE[Math.abs(visual.split('').reduce((a, c) => a + c.charCodeAt(0), 0)) % PALETTE.length]

  const shape = useMemo(() => {
    switch (visual) {
      case 'recallmap': return 'lineage'
      case 'bloodlink': return 'nodes'
      case 'careerx': return 'spiral'
      case 'isl': return 'landmarks'
      case 'ztna': return 'shield'
      default: return 'lattice'
    }
  }, [visual])

  return (
    <>
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} />
      <pointLight position={[-3, 1, 3]} intensity={16} color={color} />
      <group ref={root}>
        {shape === 'lineage' && (
          <>
            {[0, 1, 2].map((r) => (
              <mesh key={r} rotation={[r * 0.6, r * 0.8, 0]}>
                <torusGeometry args={[1.1 + r * 0.55, 0.018, 12, 100]} />
                <meshStandardMaterial color={PALETTE[r]} metalness={0.8} roughness={0.25} emissive={PALETTE[r]} emissiveIntensity={0.4} />
              </mesh>
            ))}
            {Array.from({ length: 10 }).map((_, i) => {
              const a = (i / 10) * Math.PI * 2
              const p: [number, number, number] = [Math.cos(a) * 1.8, Math.sin(a * 2) * 0.7, Math.sin(a) * 1.8]
              return (
                <group key={i}>
                  <mesh position={p}><sphereGeometry args={[0.075, 12, 12]} /><meshStandardMaterial color={PALETTE[i % 5]} emissive={PALETTE[i % 5]} emissiveIntensity={0.7} /></mesh>
                  <Line points={[[0, 0, 0], p]} color="#CBBBA0" lineWidth={0.6} transparent opacity={0.45} />
                </group>
              )
            })}
          </>
        )}
        {shape === 'shield' && (
          <>
            {[1.0, 1.45, 1.9].map((r, i) => (
              <mesh key={i} rotation={[Math.PI / 2, 0, i * 0.4]}>
                <torusGeometry args={[r, 0.035, 14, 120]} />
                <meshStandardMaterial color={PALETTE[i]} metalness={0.95} roughness={0.16} emissive={PALETTE[i]} emissiveIntensity={0.35} />
              </mesh>
            ))}
            <mesh>
              <octahedronGeometry args={[0.72, 0]} />
              <meshPhysicalMaterial color="#1C1C1C" metalness={0.9} roughness={0.15} iridescence={1} />
            </mesh>
          </>
        )}
        {shape === 'spiral' && (
          Array.from({ length: 16 }).map((_, i) => {
            const a = i * 0.55
            return (
              <mesh key={i} position={[Math.cos(a) * (0.4 + i * 0.1), (i - 8) * 0.17, Math.sin(a) * (0.4 + i * 0.1)]}>
                <boxGeometry args={[0.24, 0.07, 0.07]} />
                <meshStandardMaterial color={PALETTE[i % 5]} metalness={0.7} roughness={0.2} emissive={PALETTE[i % 5]} emissiveIntensity={0.35} />
              </mesh>
            )
          })
        )}
        {(shape === 'nodes' || shape === 'landmarks' || shape === 'lattice') && (
          <>
            <mesh>
              <icosahedronGeometry args={[0.85, 1]} />
              <meshPhysicalMaterial color="#F5F1E8" transmission={0.7} thickness={1} roughness={0.1} metalness={0.2} iridescence={0.8} />
            </mesh>
            {Array.from({ length: 12 }).map((_, i) => {
              const a = (i / 12) * Math.PI * 2
              const p: [number, number, number] = [Math.cos(a) * 1.9, Math.sin(a * 1.7) * 1.1, Math.sin(a) * 1.9]
              return (
                <group key={i}>
                  <mesh position={p}><sphereGeometry args={[0.07, 12, 12]} /><meshStandardMaterial color={PALETTE[i % 5]} emissive={PALETTE[i % 5]} emissiveIntensity={0.7} /></mesh>
                  <Line points={[[0, 0, 0], p]} color={PALETTE[i % 5]} lineWidth={0.5} transparent opacity={0.4} />
                </group>
              )
            })}
          </>
        )}
      </group>
    </>
  )
}

/* ---------- SIGNATURE MODEL 5: DIGITAL PLAYGROUND ---------- */
export function LabScene({ experiment }: { experiment: string }) {
  const group = useRef<THREE.Group>(null)
  const count = experiment === 'particles' ? 900 : experiment === 'galaxy' ? 600 : 160

  const cloud = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const c = new THREE.Color()
    for (let i = 0; i < count; i++) {
      const t = i / count
      const angle = t * Math.PI * (experiment === 'galaxy' ? 18 : 6)
      const radius = experiment === 'galaxy' ? 0.3 + t * 3.2 : 1.2 + hash01(i * 5 + 1) * 2.2
      positions[i * 3] = Math.cos(angle) * radius + (hash01(i * 5 + 2) - 0.5) * 0.35
      positions[i * 3 + 1] = (hash01(i * 5 + 3) - 0.5) * (experiment === 'galaxy' ? 0.6 : 2.6)
      positions[i * 3 + 2] = Math.sin(angle) * radius + (hash01(i * 5 + 4) - 0.5) * 0.35
      c.set(PALETTE[i % PALETTE.length])
      colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b
    }
    return { positions, colors }
  }, [count, experiment])

  useFrame((state, delta) => {
    if (group.current) {
      group.current.rotation.y += delta * (experiment === 'galaxy' ? 0.22 : 0.09)
      group.current.rotation.x = state.pointer.y * 0.4
    }
  })

  return (
    <>
      <ambientLight intensity={0.85} />
      <pointLight position={[3, 3, 4]} intensity={22} color="#526DFF" />
      <pointLight position={[-3, -2, 2]} intensity={16} color="#D3A65C" />
      <group ref={group}>
        <points visible={experiment === 'particles' || experiment === 'galaxy'}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[cloud.positions, 3]} />
            <bufferAttribute attach="attributes-color" args={[cloud.colors, 3]} />
          </bufferGeometry>
          <pointsMaterial size={experiment === 'particles' ? 0.035 : 0.055} vertexColors transparent opacity={0.9} sizeAttenuation depthWrite={false} />
        </points>

        {experiment === 'neural' && (
          Array.from({ length: 14 }).map((_, i) => {
            const a = (i / 14) * Math.PI * 2
            const p: [number, number, number] = [Math.cos(a) * 2.1, Math.sin(a * 2) * 1.2, Math.sin(a) * 1.4]
            return (
              <group key={i}>
                <Float speed={1.5 + i * 0.05} floatIntensity={0.35}>
                  <mesh position={p}>
                    <sphereGeometry args={[0.08, 12, 12]} />
                    <meshStandardMaterial color={PALETTE[i % 5]} emissive={PALETTE[i % 5]} emissiveIntensity={0.8} />
                  </mesh>
                </Float>
                <Line points={[[0, 0, 0], p]} color={PALETTE[i % 5]} lineWidth={0.6} transparent opacity={0.4} />
                {i > 0 && <Line points={[p, [Math.cos(((i - 1) / 14) * Math.PI * 2) * 2.1, Math.sin(((i - 1) / 14) * 4) * 1.2, Math.sin(((i - 1) / 14) * Math.PI * 2) * 1.4]]} color="#CBBBA0" lineWidth={0.4} transparent opacity={0.35} />}
              </group>
            )
          })
        )}

        {experiment === 'geometry' && (
          <Float speed={1.8} floatIntensity={1} rotationIntensity={0.6}>
            {[0, 1, 2, 3].map((i) => (
              <mesh key={i} position={[(i - 1.5) * 0.95, Math.sin(i) * 0.35, 0]} rotation={[i * 0.4, i * 0.5, 0]}>
                {i % 2 === 0 ? <torusKnotGeometry args={[0.42, 0.12, 90, 12]} /> : <octahedronGeometry args={[0.62, 0]} />}
                <meshPhysicalMaterial color={PALETTE[i]} metalness={0.7} roughness={0.12} iridescence={1} transmission={0.35} thickness={0.8} />
              </mesh>
            ))}
          </Float>
        )}

        {experiment === 'architecture' && (
          <group>
            {Array.from({ length: 7 }).map((_, i) => (
              <mesh key={i} position={[0, -1.2 + i * 0.4, 0]} rotation={[0, i * 0.25, 0]}>
                <boxGeometry args={[3.4 - i * 0.35, 0.07, 2.6 - i * 0.28]} />
                <meshPhysicalMaterial color={i % 2 ? '#E6DDCF' : '#F5F1E8'} transparent opacity={0.4} transmission={0.4} metalness={0.25} roughness={0.2} />
              </mesh>
            ))}
            {[-1.5, 1.5].map((x) => (
              <mesh key={x} position={[x, 0, -1.1]}>
                <cylinderGeometry args={[0.05, 0.05, 3.2, 12]} />
                <meshStandardMaterial color="#1C1C1C" metalness={0.9} roughness={0.2} />
              </mesh>
            ))}
          </group>
        )}

        {experiment === 'shader' && (
          <Float speed={2} floatIntensity={0.6}>
            <mesh>
              <sphereGeometry args={[1.55, 64, 64]} />
              <meshPhysicalMaterial color="#F5F1E8" metalness={0.55} roughness={0.06} iridescence={1} iridescenceIOR={1.6} clearcoat={1} transmission={0.55} thickness={1.2} />
            </mesh>
            <mesh scale={1.28}>
              <icosahedronGeometry args={[1.55, 2]} />
              <meshBasicMaterial color="#526DFF" wireframe transparent opacity={0.22} />
            </mesh>
          </Float>
        )}
      </group>
    </>
  )
}

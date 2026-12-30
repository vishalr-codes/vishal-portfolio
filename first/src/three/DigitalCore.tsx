import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float, Line } from '@react-three/drei'
import * as THREE from 'three'
import { hash01 } from '../lib/random'

const ACCENTS = ['#526DFF', '#9876D5', '#D3A65C', '#48BDB4', '#D77C71']

function Particles({ count = 220 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null)
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const c = new THREE.Color()
    for (let i = 0; i < count; i++) {
      const r = 1.8 + hash01(i * 7 + 1) * 2.6
      const theta = hash01(i * 7 + 2) * Math.PI * 2
      const phi = Math.acos(2 * hash01(i * 7 + 3) - 1)
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.75
      arr[i * 3 + 2] = r * Math.cos(phi) * 0.65
      c.set(ACCENTS[i % ACCENTS.length])
      colors[i * 3] = c.r
      colors[i * 3 + 1] = c.g
      colors[i * 3 + 2] = c.b
    }
    return { arr, colors }
  }, [count])

  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.05
      ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.12) * 0.12
    }
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions.arr, 3]} />
        <bufferAttribute attach="attributes-color" args={[positions.colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.045} vertexColors transparent opacity={0.85} sizeAttenuation depthWrite={false} />
    </points>
  )
}

function NeuralNetwork() {
  const nodes = useMemo(() => [
    [-1.7, 0.9, 0.4], [-1.2, -0.8, 0.8], [-0.5, 1.4, -0.4],
    [0.4, -1.3, 0.6], [1.3, 1.0, 0.3], [1.8, -0.5, -0.4],
    [0.1, 0.2, 1.4], [-0.9, 0.1, -1.2],
  ] as [number, number, number][], [])
  const edges = useMemo(() => [[0, 2], [0, 1], [1, 3], [2, 6], [2, 4], [3, 6], [4, 5], [5, 6], [1, 7], [7, 3], [7, 0]], [])
  return (
    <group>
      {nodes.map((pos, i) => (
        <mesh key={i} position={pos}>
          <sphereGeometry args={[i % 3 === 0 ? 0.065 : 0.042, 12, 12]} />
          <meshStandardMaterial color={ACCENTS[i % ACCENTS.length]} emissive={ACCENTS[i % ACCENTS.length]} emissiveIntensity={0.9} roughness={0.2} />
        </mesh>
      ))}
      {edges.map(([a, b], i) => (
        <Line key={i} points={[nodes[a], nodes[b]]} color={ACCENTS[i % ACCENTS.length]} lineWidth={0.7} transparent opacity={0.42} />
      ))}
    </group>
  )
}

function ArchitectureLayers() {
  return (
    <group rotation={[0.25, 0, -0.15]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[0, -1.05 + i * 0.7, -0.6 - i * 0.12]} rotation={[0, i * 0.22, 0]}>
          <boxGeometry args={[2.6 - i * 0.32, 0.055, 1.9 - i * 0.24]} />
          <meshPhysicalMaterial
            color={i % 2 ? '#E6DDCF' : '#F5F1E8'}
            transparent opacity={0.28}
            roughness={0.15}
            metalness={0.2}
            transmission={0.55}
            thickness={0.4}
          />
        </mesh>
      ))}
    </group>
  )
}

function CodeBars() {
  return (
    <group position={[-2.15, -0.2, 0]}>
      {Array.from({ length: 9 }).map((_, i) => (
        <mesh key={i} position={[0, (4 - i) * 0.2, (i % 3) * 0.08]}>
          <boxGeometry args={[0.42 + (i % 4) * 0.16, 0.045, 0.045]} />
          <meshStandardMaterial color={ACCENTS[i % ACCENTS.length]} emissive={ACCENTS[i % ACCENTS.length]} emissiveIntensity={0.45} metalness={0.6} roughness={0.25} />
        </mesh>
      ))}
    </group>
  )
}

export default function DigitalCore() {
  const group = useRef<THREE.Group>(null)
  const ringA = useRef<THREE.Mesh>(null)
  const ringB = useRef<THREE.Mesh>(null)
  const light = useRef<THREE.PointLight>(null)
  const [hovered, setHovered] = useState(false)
  const scroll = useRef(0)

  useEffect(() => {
    const onScroll = () => { scroll.current = Math.min(window.scrollY / (window.innerHeight || 1), 2) }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    if (group.current) {
      const targetX = state.pointer.y * 0.35 + scroll.current * 0.22
      const targetY = state.pointer.x * 0.55 + t * 0.08
      group.current.rotation.x += (targetX - group.current.rotation.x) * Math.min(1, delta * 2.2)
      group.current.rotation.y += (targetY - group.current.rotation.y) * Math.min(1, delta * 2.2)
      const s = hovered ? 1.08 : 1
      group.current.scale.setScalar(group.current.scale.x + (s - group.current.scale.x) * Math.min(1, delta * 4))
    }
    if (ringA.current) ringA.current.rotation.z += delta * 0.22
    if (ringB.current) ringB.current.rotation.x -= delta * 0.16
    if (light.current) {
      light.current.position.x = Math.cos(t * 0.7) * 3.2
      light.current.position.y = Math.sin(t * 0.5) * 2.2
    }
  })

  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 5, 4]} intensity={1.6} color="#fff8ec" />
      <pointLight ref={light} intensity={22} distance={12} color="#526DFF" />
      <pointLight position={[-3, -2, 2]} intensity={14} distance={10} color="#D3A65C" />

      <group ref={group}>
        <Float speed={1.6} floatIntensity={0.7} rotationIntensity={0.35}>
          <mesh onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)}>
            <icosahedronGeometry args={[1.05, 1]} />
            <meshPhysicalMaterial
              color="#F5F1E8"
              metalness={0.35}
              roughness={0.08}
              transmission={0.82}
              thickness={1.4}
              ior={1.45}
              iridescence={1}
              iridescenceIOR={1.3}
              clearcoat={1}
              transparent
              opacity={0.92}
            />
          </mesh>
          <mesh scale={1.22}>
            <icosahedronGeometry args={[1.05, 1]} />
            <meshBasicMaterial color="#526DFF" wireframe transparent opacity={0.18} />
          </mesh>
        </Float>

        <mesh ref={ringA} rotation={[Math.PI / 2.35, 0.2, 0]}>
          <torusGeometry args={[1.85, 0.028, 16, 140]} />
          <meshStandardMaterial color="#CBBBA0" metalness={1} roughness={0.22} emissive="#D3A65C" emissiveIntensity={0.25} />
        </mesh>
        <mesh ref={ringB} rotation={[0.6, 0.8, 0.4]}>
          <torusGeometry args={[2.25, 0.018, 14, 140]} />
          <meshStandardMaterial color="#526DFF" metalness={0.9} roughness={0.18} emissive="#526DFF" emissiveIntensity={0.4} />
        </mesh>
        <mesh rotation={[1.1, -0.4, 0.2]}>
          <torusGeometry args={[1.55, 0.012, 12, 100]} />
          <meshStandardMaterial color="#48BDB4" metalness={0.8} roughness={0.2} emissive="#48BDB4" emissiveIntensity={0.45} />
        </mesh>

        <ArchitectureLayers />
        <NeuralNetwork />
        <CodeBars />
        <Particles />
      </group>
    </>
  )
}

import { lazy, Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'

const DigitalCore = lazy(() => import('../three/DigitalCore'))
const Scenes = lazy(() => import('../three/Scenes'))

type Props = {
  scene: 'core' | 'archive' | 'universe' | 'project' | 'lab'
  visual?: string
  experiment?: string
  activeCategory?: string
  interactive?: boolean
}

export default function SceneCanvasInner({ scene, visual, experiment, activeCategory, interactive = true }: Props) {
  let content
  if (scene === 'core') content = <DigitalCore />
  else content = <Scenes kind={scene} activeCategory={activeCategory} visual={visual} experiment={experiment} />

  return (
    <Canvas
      camera={{ position: [0, 0, 6.2], fov: 45 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: scene !== 'archive', powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%' }}
    >
      <Suspense fallback={null}>
        {content}
        {interactive && <OrbitControls enableZoom={false} enablePan={false} autoRotate={scene === 'archive'} autoRotateSpeed={0.35} />}
      </Suspense>
    </Canvas>
  )
}

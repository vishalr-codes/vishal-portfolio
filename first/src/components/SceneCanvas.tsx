import { lazy } from 'react'
import { SafeScene } from './UI'

const SceneCanvasInner = lazy(() => import('./SceneCanvasInner'))

type Props = {
  scene: 'core' | 'archive' | 'universe' | 'project' | 'lab'
  visual?: string
  experiment?: string
  activeCategory?: string
  interactive?: boolean
  minHeight?: number
  className?: string
}

export default function SceneCanvas({ minHeight = 420, className = 'core-canvas', ...rest }: Props) {
  return (
    <SafeScene minHeight={minHeight}>
      <div className={className} style={{ position: 'absolute', inset: 0, minHeight }}>
        <SceneCanvasInner {...rest} />
      </div>
    </SafeScene>
  )
}

import { Canvas } from '@react-three/fiber'
import { Suspense, Component } from 'react'
import Lighting from './world/Lighting'
import Terrain from './world/Terrain'
import Environment from './world/Environment'
import Railways from './world/Railways'
import Roads from './world/Roads'
import Player from './components/Player'
import NPCs from './components/NPCs'
import CityBlock from './components/CityBlock'
import { useKeyboard } from './systems/useKeyboard'
import { CITIES } from '../game/cityData'

function SceneContent() {
  useKeyboard()

  return (
    <>
      <Lighting />
      <Terrain />
      <Roads />
      <Railways />
      <Environment />
      {CITIES.map((city) => (
        <CityBlock key={city.id} city={city} />
      ))}
      <NPCs />
      <Player />
    </>
  )
}

// Error boundary — surfaces Three.js errors instead of black screen
class SceneErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { error: null } }
  static getDerivedStateFromError(e) { return { error: e } }
  render() {
    if (this.state.error) {
      return (
        <div style={{
          position: 'fixed', inset: 0, background: '#06080f',
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', color: '#f87171', fontFamily: 'monospace',
          padding: 32, gap: 16
        }}>
          <div style={{ fontSize: 32 }}>⚠️</div>
          <div style={{ fontSize: 14, color: '#f5c842' }}>3D Scene Error</div>
          <pre style={{ fontSize: 11, color: '#f87171', maxWidth: 600, whiteSpace: 'pre-wrap', textAlign: 'left' }}>
            {this.state.error?.message}
          </pre>
          <button
            style={{ marginTop: 8, padding: '8px 20px', background: '#1e3a5f', color: '#fff', border: 'none', cursor: 'pointer' }}
            onClick={() => this.setState({ error: null })}
          >
            Retry
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

const FallbackBox = () => (
  <mesh>
    <boxGeometry args={[1, 1, 1]} />
    <meshBasicMaterial color="orange" />
  </mesh>
)

export default function Scene() {
  return (
    <SceneErrorBoundary>
      <Canvas
        shadows
        camera={{ fov: 60, near: 0.1, far: 500, position: [0, 9, 14] }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        dpr={[1, 1.5]}
        style={{ position: 'absolute', inset: 0 }}
      >
        <Suspense fallback={<FallbackBox />}>
          <SceneContent />
        </Suspense>
      </Canvas>
    </SceneErrorBoundary>
  )
}

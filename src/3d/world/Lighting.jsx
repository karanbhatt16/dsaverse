import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

/**
 * Lighting — cinematic lighting rig
 * - HemisphereLight for sky/ground bounce
 * - DirectionalLight as the sun with shadows
 * - Subtle fill light from the opposite side
 */
export default function Lighting() {
  const sunRef = useRef()

  // Slowly animate sun position for a time-of-day feel (very subtle)
  useFrame(({ clock }) => {
    if (!sunRef.current) return
    const t = clock.getElapsedTime() * 0.01
    sunRef.current.position.x = Math.sin(t) * 80 + 50
    sunRef.current.position.y = Math.cos(t * 0.3) * 20 + 60
  })

  return (
    <>
      {/* Sky/ground ambient bounce */}
      <hemisphereLight
        skyColor="#b8d4f0"
        groundColor="#2a4a1a"
        intensity={0.6}
      />

      {/* Main sun — casts shadows */}
      <directionalLight
        ref={sunRef}
        position={[50, 80, 30]}
        intensity={2.2}
        color="#ffe8c0"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={400}
        shadow-camera-left={-120}
        shadow-camera-right={120}
        shadow-camera-top={120}
        shadow-camera-bottom={-120}
        shadow-bias={-0.001}
      />

      {/* Cool fill from opposite side — gives depth */}
      <directionalLight
        position={[-40, 30, -60]}
        intensity={0.4}
        color="#8ab4e8"
      />

      {/* Subtle ambient so nothing is pitch black */}
      <ambientLight intensity={0.18} color="#1a2a4a" />
    </>
  )
}

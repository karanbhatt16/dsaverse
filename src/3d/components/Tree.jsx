import { useRef, useMemo } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'

/**
 * Tree — low-poly realistic tree with:
 * - Tapered trunk
 * - Multi-layer foliage clusters
 * - Shadow casting
 * - Shake reaction (triggered externally via shakeRef)
 */
export default function Tree({ position, scale = 1, variant = 0 }) {
  const groupRef = useRef()
  const foliageRef = useRef()
  const shakeIntensity = useRef(0)

  // Slight idle sway
  useFrame(({ clock }) => {
    if (!groupRef.current) return
    const t = clock.getElapsedTime()
    const baseFreq = 0.4 + variant * 0.15
    const swayX = Math.sin(t * baseFreq + position[0]) * 0.012
    const swayZ = Math.cos(t * baseFreq * 0.7 + position[2]) * 0.008

    // Decay shake
    if (shakeIntensity.current > 0) {
      shakeIntensity.current *= 0.88
      groupRef.current.rotation.x = swayX + Math.sin(t * 18) * shakeIntensity.current
      groupRef.current.rotation.z = swayZ + Math.cos(t * 22) * shakeIntensity.current
    } else {
      groupRef.current.rotation.x = swayX
      groupRef.current.rotation.z = swayZ
    }
  })

  // Expose shake trigger
  groupRef.shake = () => { shakeIntensity.current = 0.18 }

  const trunkHeight = (1.8 + variant * 0.4) * scale
  const trunkRadius = (0.12 + variant * 0.03) * scale

  // Foliage colors vary per variant
  const foliageColors = [
    ['#1a4a0a', '#2a6614', '#1e5210'],
    ['#0e3808', '#1a5010', '#163a0c'],
    ['#224a10', '#2e5e18', '#1a4008'],
  ]
  const [c1, c2, c3] = foliageColors[variant % 3]

  return (
    <group ref={groupRef} position={position}>
      {/* Trunk */}
      <mesh castShadow position={[0, trunkHeight / 2, 0]}>
        <cylinderGeometry args={[trunkRadius * 0.6, trunkRadius, trunkHeight, 7]} />
        <meshLambertMaterial color="#3a2010" />
      </mesh>

      {/* Trunk roots base */}
      <mesh castShadow position={[0, 0.1 * scale, 0]}>
        <cylinderGeometry args={[trunkRadius * 1.4, trunkRadius * 1.8, 0.3 * scale, 7]} />
        <meshLambertMaterial color="#2e1a0a" />
      </mesh>

      {/* Foliage — bottom layer (widest) */}
      <mesh
        castShadow
        receiveShadow
        position={[0, trunkHeight * 0.72, 0]}
      >
        <coneGeometry args={[(0.9 + variant * 0.15) * scale, (1.2 + variant * 0.2) * scale, 7]} />
        <meshLambertMaterial color={c1} />
      </mesh>

      {/* Foliage — mid layer */}
      <mesh
        castShadow
        receiveShadow
        position={[0.05 * scale, trunkHeight * 0.88, 0]}
      >
        <coneGeometry args={[(0.72 + variant * 0.1) * scale, (1.0 + variant * 0.15) * scale, 6]} />
        <meshLambertMaterial color={c2} />
      </mesh>

      {/* Foliage — top cap */}
      <mesh
        ref={foliageRef}
        castShadow
        position={[-0.04 * scale, trunkHeight * 1.05, 0]}
      >
        <coneGeometry args={[(0.5 + variant * 0.06) * scale, (0.8 + variant * 0.12) * scale, 5]} />
        <meshLambertMaterial color={c3} />
      </mesh>
    </group>
  )
}

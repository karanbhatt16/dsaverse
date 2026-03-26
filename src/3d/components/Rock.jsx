import { useMemo } from 'react'
import * as THREE from 'three'

/**
 * Rock — low-poly rock cluster using icosahedron with random scale
 */
export default function Rock({ position, scale = 1, variant = 0 }) {
  const rotY = useMemo(() => (variant * 1.3) % (Math.PI * 2), [variant])
  const rotZ = useMemo(() => (variant * 0.7) % 0.4, [variant])

  const colorMap = ['#504e64', '#3a3848', '#5a5870', '#484660']
  const color = colorMap[variant % 4]

  const sizes = [
    [0.4 * scale, 0.3 * scale, 0.5 * scale],
    [0.6 * scale, 0.4 * scale, 0.5 * scale],
    [0.35 * scale, 0.28 * scale, 0.4 * scale],
  ]
  const [sx, sy, sz] = sizes[variant % 3]

  return (
    <group position={position} rotation={[0, rotY, rotZ]}>
      {/* Main rock */}
      <mesh castShadow receiveShadow scale={[sx, sy, sz]}>
        <icosahedronGeometry args={[1, 1]} />
        <meshLambertMaterial color={color} flatShading />
      </mesh>

      {/* Smaller companion rock */}
      <mesh
        castShadow
        receiveShadow
        position={[0.3 * scale, -0.1 * scale, 0.2 * scale]}
        scale={[sx * 0.55, sy * 0.55, sz * 0.55]}
        rotation={[0, rotY * 0.5, 0]}
      >
        <icosahedronGeometry args={[1, 1]} />
        <meshLambertMaterial color={colorMap[(variant + 1) % 4]} flatShading />
      </mesh>
    </group>
  )
}

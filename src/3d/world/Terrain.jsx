import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const WORLD_SIZE = 700
const SEGMENTS = 256

function noise(x, z) {
  return (
    Math.sin(x * 0.28) * Math.cos(z * 0.31) +
    Math.sin(x * 0.71 + z * 0.53) * 0.6 +
    Math.cos(x * 0.15 - z * 0.22) * 0.4
  )
}

export default function Terrain() {
  const meshRef = useRef()

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE, SEGMENTS, SEGMENTS)
    geo.rotateX(-Math.PI / 2)

    const pos = geo.attributes.position
    const colors = new Float32Array(pos.count * 3)

    const cGrass = new THREE.Color('#2a5a18')
    const cDark  = new THREE.Color('#1a3a0e')
    const cMtn   = new THREE.Color('#3a3858')
    const cSnow  = new THREE.Color('#9a9ab8')
    const cSand  = new THREE.Color('#7a6a30')
    const cWater = new THREE.Color('#0f2d4a')

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const z = pos.getZ(i)
      const n = noise(x * 0.04, z * 0.04)
      let h = 0
      const c = new THREE.Color()

      if (Math.abs(x) < 6) {
        h = -1.0
        c.copy(cWater)
      } else if (n > 0.5) {
        h = (n - 0.5) * 16 + 1
        c.lerpColors(cMtn, cSnow, Math.min(1, (h - 1) / 8))
      } else if (n > 0.2) {
        h = (n - 0.2) * 2.5
        c.lerpColors(cDark, cMtn, (n - 0.2) / 0.3)
      } else if (n > -0.1) {
        h = Math.max(0, n * 0.6)
        c.lerpColors(cGrass, cDark, (n + 0.1) / 0.3)
      } else if (n > -0.3) {
        h = n * 0.3
        c.lerpColors(cSand, cGrass, (n + 0.3) / 0.2)
      } else {
        h = -0.5
        c.copy(cWater)
      }

      pos.setY(i, h)
      colors[i * 3]     = c.r
      colors[i * 3 + 1] = c.g
      colors[i * 3 + 2] = c.b
    }

    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    geo.computeVertexNormals()
    return geo
  }, [])

  // Subtle grass wave animation
  useFrame(({ clock }) => {
    if (!meshRef.current) return
    const t = clock.getElapsedTime()
    meshRef.current.rotation.z = Math.sin(t * 0.1) * 0.001
  })

  return (
    <mesh ref={meshRef} geometry={geometry} receiveShadow castShadow>
      <meshLambertMaterial vertexColors side={THREE.FrontSide} />
    </mesh>
  )
}

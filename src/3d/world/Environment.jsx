import { Sky } from '@react-three/drei'
import { useMemo } from 'react'
import Tree from '../components/Tree'
import Rock from '../components/Rock'

// Seeded pseudo-random
function seededRand(seed) {
  const x = Math.sin(seed + 1) * 43758.5453123
  return x - Math.floor(x)
}

const WORLD_HALF = 350
const TREE_COUNT = 200
const ROCK_COUNT = 100
const BUSH_COUNT = 150

// Road network definition for exclusion
const ROAD_NETWORK = [
  { start: [-50, -40], end: [170, -40] },
  { start: [170, -40], end: [170, 80] },
  { start: [170, 80], end: [180, 180] },
  { start: [180, 180], end: [10, 180] },
  { start: [-50, -40], end: [-50, 80] },
  { start: [-50, 80], end: [10, 180] },
  { start: [10, 180], end: [170, 300] },
  { start: [170, 300], end: [-50, 300] },
  { start: [-50, 300], end: [-50, 80] },
]

// Check if point is near a road
function isNearRoad(x, z, roadWidth = 5) {
  for (const road of ROAD_NETWORK) {
    const dx = road.end[0] - road.start[0]
    const dz = road.end[1] - road.start[1]
    const len = Math.sqrt(dx * dx + dz * dz)
    
    // Vector from road start to point
    const px = x - road.start[0]
    const pz = z - road.start[1]
    
    // Project point onto road
    const t = Math.max(0, Math.min(1, (px * dx + pz * dz) / (len * len)))
    const closestX = road.start[0] + dx * t
    const closestZ = road.start[1] + dz * t
    
    const distToRoad = Math.sqrt((x - closestX) ** 2 + (z - closestZ) ** 2)
    if (distToRoad < roadWidth) return true
  }
  return false
}

/**
 * Bush - small shrub for roadside and landscaping
 */
function Bush({ position, scale = 1 }) {
  return (
    <mesh position={position} castShadow>
      <sphereGeometry args={[0.5 * scale, 6, 6]} />
      <meshLambertMaterial color="#1a5010" />
    </mesh>
  )
}

export default function Environment() {
  // Natural tree clustering - trees are more grouped near forests
  const trees = useMemo(() => {
    const out = []
    
    // Forest cluster 1: Ancient Forest area (around 10, 180)
    for (let i = 0; i < 50; i++) {
      const angle = seededRand(i * 1.1) * Math.PI * 2
      const dist = 15 + seededRand(i * 2.2) * 25
      const x = 10 + Math.cos(angle) * dist
      const z = 180 + Math.sin(angle) * dist
      const scale = 0.8 + seededRand(i * 1.3) * 0.8
      const variant = Math.floor(seededRand(i * 3.3) * 3)

      // Check bounds and avoid roads
      if (Math.abs(x) < 240 && Math.abs(z) < 240 && !isNearRoad(x, z, 5)) {
        out.push({ id: i, position: [x, 0, z], scale, variant })
      }
    }

    // Forest cluster 2: Southwest area (around -50, 300)
    for (let i = 50; i < 90; i++) {
      const angle = seededRand(i * 1.1) * Math.PI * 2
      const dist = 12 + seededRand(i * 2.2) * 20
      const x = -50 + Math.cos(angle) * dist
      const z = 300 + Math.sin(angle) * dist
      const scale = 0.7 + seededRand(i * 1.3) * 0.7
      const variant = Math.floor(seededRand(i * 3.3) * 3)

      if (Math.abs(x) < 240 && Math.abs(z) < 240 && !isNearRoad(x, z, 5)) {
        out.push({ id: i, position: [x, 0, z], scale, variant })
      }
    }

    // Forest cluster 3: East side (around 180, 180)
    for (let i = 90; i < 130; i++) {
      const angle = seededRand(i * 1.1) * Math.PI * 2
      const dist = 18 + seededRand(i * 2.2) * 22
      const x = 180 + Math.cos(angle) * dist
      const z = 180 + Math.sin(angle) * dist
      const scale = 0.75 + seededRand(i * 1.3) * 0.75
      const variant = Math.floor(seededRand(i * 3.3) * 3)

      if (Math.abs(x) < 240 && Math.abs(z) < 240 && !isNearRoad(x, z, 5)) {
        out.push({ id: i, position: [x, 0, z], scale, variant })
      }
    }

    // Scattered trees in open areas
    for (let i = 130; i < 200; i++) {
      const x = (seededRand(i * 3.1) - 0.5) * WORLD_HALF * 1.8
      const z = (seededRand(i * 7.3) - 0.5) * WORLD_HALF * 1.8
      const scale = 0.6 + seededRand(i * 11.7) * 1.0
      const variant = Math.floor(seededRand(i * 5.3) * 3)

      // Skip city zones, river, and roads
      const skipRiver = Math.abs(x) < 8
      const skipRoads = isNearRoad(x, z, 5)
      const skipCities = [
        [50, 50], [270, 50], [50, 170], [270, 170],
        [110, 270], [280, 270], [50, 390], [270, 390]
      ].some(([cx, cz]) => {
        const wcx = cx - 100
        const wcz = cz - 90
        return Math.abs(x - wcx) < 18 && Math.abs(z - wcz) < 18
      })

      if (!skipRiver && !skipRoads && !skipCities && Math.abs(x) < 240 && Math.abs(z) < 240) {
        out.push({ id: i, position: [x, 0, z], scale, variant })
      }
    }

    return out
  }, [])

  // Bushes along roads and scattered
  const bushes = useMemo(() => {
    const out = []

    // Road side bushes - along major roads (but offset from actual road)
    const roads = [
      { start: [-50, -40], end: [170, -40], lane: 2.5 }, // North highway
      { start: [170, -40], end: [170, 80], lane: 2.5 },   // East expressway
      { start: [170, 80], end: [180, 180], lane: 2.5 },   // Metro link
      { start: [180, 180], end: [10, 180], lane: 2.5 },   // Central boulevard
      { start: [-50, -40], end: [-50, 80], lane: 2.5 },   // West valley
      { start: [-50, 80], end: [10, 180], lane: 2.5 },    // Forest trail
      { start: [10, 180], end: [170, 300], lane: 2.5 },   // South connector
      { start: [170, 300], end: [-50, 300], lane: 2.5 },  // Lower ring
      { start: [-50, 300], end: [-50, 80], lane: 2.5 },   // West ring return
    ]

    let bushId = 0
    roads.forEach((road) => {
      const dx = road.end[0] - road.start[0]
      const dz = road.end[1] - road.start[1]
      const dist = Math.sqrt(dx * dx + dz * dz)
      const count = Math.ceil(dist / 2)

      for (let i = 0; i < count; i++) {
        const t = i / Math.max(1, count)
        // Offset bushes away from road center (place at side)
        const roadOffsetX = -dz / dist * 8 // Perpendicular offset
        const roadOffsetZ = dx / dist * 8
        const x = road.start[0] + dx * t + roadOffsetX + (seededRand(bushId * 1.7) - 0.5) * 2
        const z = road.start[1] + dz * t + roadOffsetZ + (seededRand(bushId * 2.3) - 0.5) * 2
        const scale = 0.5 + seededRand(bushId * 3.1) * 0.4

        // Only add if not directly on road
        if (!isNearRoad(x, z, 3)) {
          out.push({
            id: bushId,
            position: [x, 0.2, z],
            scale,
          })
        }
        bushId++
      }
    })

    return out.filter(b => Math.abs(b.position[0]) < 240 && Math.abs(b.position[2]) < 240)
  }, [])

  const rocks = useMemo(() => {
    const out = []
    for (let i = 0; i < ROCK_COUNT; i++) {
      const x = (seededRand(i * 2.9 + 100) - 0.5) * WORLD_HALF * 1.7
      const z = (seededRand(i * 6.1 + 200) - 0.5) * WORLD_HALF * 1.7
      const scale = 0.5 + seededRand(i * 9.3) * 1.5
      out.push({ id: i, position: [x, 0, z], scale, variant: i % 4 })
    }
    return out
  }, [])

  return (
    <>
      {/* Atmospheric sky */}
      <Sky
        distance={45000}
        sunPosition={[50, 18, -80]}
        turbidity={8}
        rayleigh={1.2}
        mieCoefficient={0.005}
        mieDirectionalG={0.82}
      />

      {/* Distance fog */}
      <fog attach="fog" args={['#8ab0d8', 80, 350]} />

      {/* Trees - clustered in forests */}
      {trees.map((t) => (
        <Tree
          key={t.id}
          position={t.position}
          scale={t.scale}
          variant={t.variant}
        />
      ))}

      {/* Bushes - along roads and scattered */}
      {bushes.map((b) => (
        <Bush
          key={`bush-${b.id}`}
          position={b.position}
          scale={b.scale}
        />
      ))}

      {/* Rocks - scattered across terrain */}
      {rocks.map((r) => (
        <Rock
          key={r.id}
          position={r.position}
          scale={r.scale}
          variant={r.variant}
        />
      ))}

      {/* Water plane for rivers/lakes */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.75, 0]}
        receiveShadow
      >
        <planeGeometry args={[500, 500]} />
        <meshLambertMaterial
          color="#0f2d4a"
          transparent
          opacity={0.88}
        />
      </mesh>
    </>
  )
}

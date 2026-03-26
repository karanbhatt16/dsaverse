import { useMemo } from 'react'

// Noise function — matches Terrain.jsx and Player.jsx
function noise(x, z) {
  return (
    Math.sin(x * 0.28) * Math.cos(z * 0.31) +
    Math.sin(x * 0.71 + z * 0.53) * 0.6 +
    Math.cos(x * 0.15 - z * 0.22) * 0.4
  )
}

// Sample terrain height at world position
function getTerrainHeight(x, z) {
  const n = noise(x * 0.04, z * 0.04)
  let h = 0

  if (Math.abs(x) < 6) {
    h = -1.0
  } else if (n > 0.5) {
    h = (n - 0.5) * 16 + 1
  } else if (n > 0.2) {
    h = (n - 0.2) * 2.5
  } else if (n > -0.1) {
    h = Math.max(0, n * 0.6)
  } else if (n > -0.3) {
    h = n * 0.3
  } else {
    h = -0.5
  }
  return h
}

/**
 * Modern road segment with lanes, markings, and shoulders
 */
function RoadSegment({ startPos, endPos, width = 8 }) {
  const dx = endPos[0] - startPos[0]
  const dz = endPos[1] - startPos[1]
  const dist = Math.sqrt(dx * dx + dz * dz)
  const angle = Math.atan2(dx, dz)
  const midX = (startPos[0] + endPos[0]) / 2
  const midZ = (startPos[1] + endPos[1]) / 2
  
  // Sample terrain height at multiple points for better accuracy
  const startH = getTerrainHeight(startPos[0], startPos[1])
  const endH = getTerrainHeight(endPos[0], endPos[1])
  const midH = getTerrainHeight(midX, midZ)
  const avgH = (startH + endH + midH) / 3
  
  // Calculate pitch angle based on slope for realistic bending
  const pitchAngle = Math.atan((endH - startH) / dist)

  // Asphalt road - dark gray (laid flat on ground)
  return (
    <group position={[midX, avgH + 0.15, midZ]} rotation={[pitchAngle, angle, 0]}>
      {/* Main asphalt (dark) - horizontal plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow castShadow>
        <planeGeometry args={[width, dist]} />
        <meshStandardMaterial color="#2a2a2a" roughness={0.9} metallicness={0.1} />
      </mesh>

      {/* Left shoulder (lighter gray) */}
      <mesh position={[-width / 2 - 0.5, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1.0, dist]} />
        <meshStandardMaterial color="#4a4a5a" roughness={0.95} />
      </mesh>

      {/* Right shoulder (lighter gray) */}
      <mesh position={[width / 2 + 0.5, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1.0, dist]} />
        <meshStandardMaterial color="#4a4a5a" roughness={0.95} />
      </mesh>

      {/* Center line markings */}
      <CenterLineMarkings dist={dist} />

      {/* Road reflection effect */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[width * 0.8, dist * 0.3]} />
        <meshBasicMaterial color="#ffffff" opacity={0.03} transparent />
      </mesh>
    </group>
  )
}

/**
 * Center line dashed markings
 */
function CenterLineMarkings({ dist }) {
  const dashCount = Math.ceil(dist / 2.5)
  const dashes = []

  for (let i = 0; i < dashCount; i++) {
    const z = -dist / 2 + (i * 2.5)
    dashes.push(z)
  }

  return (
    <group>
      {dashes.map((z, i) =>
        i % 2 === 0 ? (
          <mesh key={`dash-${i}`} position={[0, 0, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.4, 1.8]} />
            <meshBasicMaterial color="#ffea00" />
          </mesh>
        ) : null
      )}
    </group>
  )
}

/**
 * road intersections with crosswalks
 */
function RoadIntersection({ position }) {
  const h = getTerrainHeight(position[0], position[1])
  
  return (
    <group position={[position[0], h + 0.15, position[1]]}>
      {/* Intersection area - slightly darker */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#252525" roughness={0.9} />
      </mesh>
    </group>
  )
}

/**
 * Modern road network connecting cities
 */
export default function Roads() {
  const roadNetwork = useMemo(() => [
    // Warehouse District to Iron Rails (horizontal highway)
    { start: [-50, -40], end: [170, -40], name: 'North Highway' },
    // Iron Rails to Sky Terminal (vertical expressway)
    { start: [170, -40], end: [170, 80], name: 'East Expressway' },
    // Sky Terminal to Neon Metro (diagonal connector)
    { start: [170, 80], end: [180, 180], name: 'Metro Link' },
    // Neon Metro to Ancient Forest (horizontal boulevard)
    { start: [180, 180], end: [10, 180], name: 'Central Boulevard' },
    // Warehouse District to Volcano Peak (vertical valley road)
    { start: [-50, -40], end: [-50, 80], name: 'West Valley Road' },
    // Volcano Peak to Ancient Forest (diagonal highway)
    { start: [-50, 80], end: [10, 180], name: 'Forest Trail Highway' },
    // Ancient Forest to Shadow HQ (southern connector)
    { start: [10, 180], end: [170, 300], name: 'South Connector' },
    // Shadow HQ to Crystal Caves (southern ring)
    { start: [170, 300], end: [-50, 300], name: 'Lower Ring Road' },
    // Crystal Caves back to Volcano Peak (western ring)
    { start: [-50, 300], end: [-50, 80], name: 'West Ring Return' },
  ], [])

  // City intersections
  const intersections = useMemo(() => [
    [-50, -40], [170, -40], [170, 80], [180, 180], [10, 180],
    [-50, 80], [170, 300], [-50, 300],
  ], [])

  return (
    <group>
      {/* Render all roads */}
      {roadNetwork.map((road, i) => (
        <RoadSegment
          key={`road-${i}`}
          startPos={road.start}
          endPos={road.end}
          width={8}
        />
      ))}

      {/* Render all intersections */}
      {intersections.map((pos, i) => (
        <RoadIntersection key={`intersection-${i}`} position={pos} />
      ))}
    </group>
  )
}

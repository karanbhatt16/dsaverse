import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Railway track with cross-ties
 */
function TrackSegment({ startPos, endPos, color = '#4a4a5a' }) {
  const dx = endPos[0] - startPos[0]
  const dz = endPos[1] - startPos[1]
  const dist = Math.sqrt(dx * dx + dz * dz)
  const angle = Math.atan2(dx, dz)
  const midX = (startPos[0] + endPos[0]) / 2
  const midZ = (startPos[1] + endPos[1]) / 2

  // Rails
  const rails = [
    { ox: -0.75 },
    { ox: 0.75 },
  ]

  // Ties
  const tieCount = Math.ceil(dist / 1.2)
  const ties = []
  for (let i = 0; i <= tieCount; i++) {
    const t = i / Math.max(1, tieCount)
    ties.push({
      x: startPos[0] + dx * t,
      z: startPos[1] + dz * t,
    })
  }

  return (
    <group rotation={[0, angle, 0]} position={[midX, -0.05, midZ]}>
      {/* Left rail */}
      <mesh castShadow>
        <boxGeometry args={[0.15, 0.1, dist]} />
        <meshLambertMaterial color={color} />
      </mesh>

      {/* Right rail */}
      <mesh position={[1.5, 0, 0]} castShadow>
        <boxGeometry args={[0.15, 0.1, dist]} />
        <meshLambertMaterial color={color} />
      </mesh>

      {/* Ties (cross-connections) */}
      {ties.map((tie, i) => (
        <mesh key={i} position={[-0.75 - (midX - tie.x), 0, (tie.z - midZ)]}>
          <boxGeometry args={[1.5, 0.08, 0.2]} />
          <meshLambertMaterial color="#3a3a4a" />
        </mesh>
      ))}
    </group>
  )
}

/**
 * Train car
 */
function TrainCar({ position, rotation, type = 'cargo' }) {
  const colors = {
    cargo: '#c0392b',
    passenger: '#3498db',
    locomotive: '#2c3e50',
    tank: '#f39c12',
  }

  const color = colors[type] || colors.cargo
  const [length, height, width] = type === 'locomotive' ? [2.5, 2, 1.5] : [3, 2.2, 1.6]

  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Car body */}
      <mesh castShadow position={[0, height / 2, 0]}>
        <boxGeometry args={[width, height, length]} />
        <meshLambertMaterial color={color} />
      </mesh>

      {/* Wheels (left side) */}
      <mesh position={[-width / 2 - 0.2, 0.3, -length / 2 + 0.5]}>
        <cylinderGeometry args={[0.3, 0.3, 0.15, 12]} rotation={[Math.PI / 2, 0, 0]} />
        <meshLambertMaterial color="#1a1a2e" />
      </mesh>
      <mesh position={[-width / 2 - 0.2, 0.3, length / 2 - 0.5]}>
        <cylinderGeometry args={[0.3, 0.3, 0.15, 12]} rotation={[Math.PI / 2, 0, 0]} />
        <meshLambertMaterial color="#1a1a2e" />
      </mesh>

      {/* Wheels (right side) */}
      <mesh position={[width / 2 + 0.2, 0.3, -length / 2 + 0.5]}>
        <cylinderGeometry args={[0.3, 0.3, 0.15, 12]} rotation={[Math.PI / 2, 0, 0]} />
        <meshLambertMaterial color="#1a1a2e" />
      </mesh>
      <mesh position={[width / 2 + 0.2, 0.3, length / 2 - 0.5]}>
        <cylinderGeometry args={[0.3, 0.3, 0.15, 12]} rotation={[Math.PI / 2, 0, 0]} />
        <meshLambertMaterial color="#1a1a2e" />
      </mesh>

      {/* Windows for passenger cars */}
      {type === 'passenger' &&
        [-0.6, 0, 0.6].map((z, i) => (
          <mesh key={i} position={[0, height - 0.3, z]}>
            <boxGeometry args={[width - 0.2, 0.6, 0.08]} />
            <meshBasicMaterial color="#4da6ff" transparent opacity={0.5} />
          </mesh>
        ))}

      {/* Coupling */}
      <mesh position={[0, height / 2, length / 2 + 0.15]}>
        <boxGeometry args={[0.2, 0.2, 0.3]} />
        <meshLambertMaterial color={'#1a1a2e'} />
      </mesh>
    </group>
  )
}

/**
 * Moving train following a path
 */
function Train({ trackStart, trackEnd, speed = 0.3 }) {
  const trainRef = useRef()
  const timeRef = useRef(0)

  // Train composition: locomotive + cargo cars
  const trainCars = [
    { type: 'locomotive', offset: 0 },
    { type: 'cargo', offset: -3 },
    { type: 'cargo', offset: -6 },
    { type: 'cargo', offset: -9 },
    { type: 'passenger', offset: -12 },
  ]

  useFrame((_, delta) => {
    if (!trainRef.current) return
    timeRef.current += delta * speed
    if (timeRef.current > 2) timeRef.current -= 2 // Loop the path

    const t = Number.isFinite(timeRef.current) ? timeRef.current / 2 : 0
    const dx = trackEnd[0] - trackStart[0]
    const dz = trackEnd[1] - trackStart[1]
    const distance = Math.sqrt(dx * dx + dz * dz)

    trainRef.current.position.x = trackStart[0] + dx * t
    trainRef.current.position.z = trackStart[1] + dz * t
    trainRef.current.rotation.y = Math.atan2(dx, dz)
  })

  return (
    <group ref={trainRef} position={trackStart}>
      {trainCars.map((car, i) => (
        <TrainCar
          key={i}
          position={[0, 0, car.offset]}
          rotation={0}
          type={car.type}
        />
      ))}
    </group>
  )
}

/**
 * Complete railway system with multiple routes
 */
export default function Railways() {
  // Define railway routes connecting cities
  // Using world positions (already adjusted for -100, -90 offset in city positions)
  const routes = useMemo(() => [
    // Warehouse District (50,50) to Iron Rails (270,50) - horizontal route
    {
      start: [-50, -40],  // Warehouse (50-100, 50-90)
      end: [170, -40],     // Iron Rails (270-100, 50-90)
      trains: [
        { offset: 0, speed: 0.15 },
        { offset: 110, speed: 0.15, delay: 1 },
      ],
    },
    // Iron Rails (270,50) to Sky Terminal (270,170)
    {
      start: [170, -40],
      end: [170, 80],
      trains: [
        { offset: 0, speed: 0.12, delay: 0.5 },
      ],
    },
    // Sky Terminal (270,170) to Neon Metro (280,270)
    {
      start: [170, 80],
      end: [180, 180],
      trains: [
        { offset: 0, speed: 0.18, delay: 0 },
      ],
    },
    // Neon Metro (280,270) to Ancient Forest (110,270)
    {
      start: [180, 180],
      end: [10, 180],
      trains: [
        { offset: 0, speed: 0.16, delay: 0.7 },
        { offset: 85, speed: 0.16, delay: 0.9 },
      ],
    },
    // Ancient Forest (110,270) to Shadow HQ (270,390)
    {
      start: [10, 180],
      end: [170, 300],
      trains: [
        { offset: 0, speed: 0.14, delay: 0 },
      ],
    },
    // Shadow HQ (270,390) to Crystal Caves (50,390)
    {
      start: [170, 300],
      end: [-50, 300],
      trains: [
        { offset: 0, speed: 0.15, delay: 0.4 },
      ],
    },
    // Volcano Peak (50,170) to Crystal Caves (50,390)
    {
      start: [-50, 80],
      end: [-50, 300],
      trains: [
        { offset: 0, speed: 0.13, delay: 0.2 },
      ],
    },
  ], [])

  return (
    <group>
      {/* Render tracks */}
      {routes.map((route, i) => (
        <TrackSegment key={`track-${i}`} startPos={route.start} endPos={route.end} />
      ))}

      {/* Render trains */}
      {routes.map((route, i) =>
        route.trains.map((trainConfig, j) => (
          <Train
            key={`train-${i}-${j}`}
            trackStart={route.start}
            trackEnd={route.end}
            speed={trainConfig.speed}
          />
        ))
      )}
    </group>
  )
}

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../../game/store/useGameStore'

/**
 * NPC with waypoint-based movement and dialogue
 */
function NPC({ id, name, position, waypoints, variant = 0, dialogue = '' }) {
  const npcRef = useRef()
  const waypointIndexRef = useRef(0)
  const pathProgressRef = useRef(0)
  const rotationRef = useRef(0)

  // NPC colors/variants
  const colors = [
    { shirt: '#e74c3c', pants: '#2c3e50' },
    { shirt: '#3498db', pants: '#34495e' },
    { shirt: '#2ecc71', pants: '#27ae60' },
    { shirt: '#f39c12', pants: '#8b4513' },
    { shirt: '#9b59b6', pants: '#2c3e50' },
  ]
  const color = colors[variant % colors.length]
  const speed = 1.5

  // Animate walking between waypoints
  useFrame((_, delta) => {
    if (!npcRef.current || waypoints.length < 2) return

    pathProgressRef.current += speed * delta
    const currentWaypoint = waypoints[waypointIndexRef.current]
    const nextWaypoint = waypoints[(waypointIndexRef.current + 1) % waypoints.length]

    const dx = nextWaypoint[0] - currentWaypoint[0]
    const dz = nextWaypoint[1] - currentWaypoint[1]
    const distance = Math.sqrt(dx * dx + dz * dz)

    if (pathProgressRef.current >= distance) {
      waypointIndexRef.current = (waypointIndexRef.current + 1) % waypoints.length
      pathProgressRef.current = 0
    }

    const progress = pathProgressRef.current / distance
    const x = currentWaypoint[0] + dx * progress
    const z = currentWaypoint[1] + dz * progress

    npcRef.current.position.x = x
    npcRef.current.position.z = z

    // Face direction of movement
    const moveAngle = Math.atan2(dx, dz)
    rotationRef.current = moveAngle + Math.PI / 2
    npcRef.current.rotation.y = rotationRef.current
  })

  return (
    <group ref={npcRef} position={position}>
      {/* Label with NPC name */}
      <group position={[0, 2.2, 0]} scale={[0.005, 0.005, 0.005]}>
        <mesh>
          <planeGeometry args={[400, 200]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>

      {/* Head */}
      <mesh position={[0, 1.5, 0]} castShadow>
        <boxGeometry args={[0.3, 0.35, 0.3]} />
        <meshLambertMaterial color="#f5c18a" />
      </mesh>

      {/* Torso */}
      <mesh position={[0, 0.95, 0]} castShadow>
        <boxGeometry args={[0.4, 0.55, 0.25]} />
        <meshLambertMaterial color={color.shirt} />
      </mesh>

      {/* Legs */}
      <mesh position={[0, 0.45, 0]} castShadow>
        <boxGeometry args={[0.3, 0.5, 0.2]} />
        <meshLambertMaterial color={color.pants} />
      </mesh>

      {/* Arms */}
      <mesh position={[-0.28, 1.0, 0]} castShadow>
        <boxGeometry args={[0.12, 0.4, 0.15]} />
        <meshLambertMaterial color="#f5c18a" />
      </mesh>
      <mesh position={[0.28, 1.0, 0]} castShadow>
        <boxGeometry args={[0.12, 0.4, 0.15]} />
        <meshLambertMaterial color="#f5c18a" />
      </mesh>

      {/* Shadow circle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
        <circleGeometry args={[0.25, 8]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.2} />
      </mesh>
    </group>
  )
}

/**
 * NPCs manager with dialogue and waypoint movement
 */
export default function NPCs() {
  const npcData = useMemo(() => [
    // Warehouse District
    { name: 'Marcus', city: 'Warehouse', dialogue: 'Welcome to the warehouse. We ship goods worldwide!', waypoints: [[-50, -40], [-45, -40], [-50, -35], [-55, -35]] },
    { name: 'Elena', city: 'Warehouse', dialogue: 'Looking for supplies? Check our inventory.', waypoints: [[-48, -42], [-52, -42], [-48, -38], [-52, -38]] },
    { name: 'Jake', city: 'Warehouse', dialogue: 'Cargo loading in progress.', waypoints: [[-50, -45], [-45, -45], [-50, -40], [-55, -40]] },

    // Iron Rails
    { name: 'Thomas', city: 'Iron Rails', dialogue: 'All aboard! Trains depart every hour.', waypoints: [[170, -40], [175, -40], [170, -35], [165, -35]] },
    { name: 'Sarah', city: 'Iron Rails', dialogue: 'Ticket sales at the counter. Next train in 10 minutes!', waypoints: [[172, -38], [177, -38], [172, -43], [167, -43]] },
    { name: 'Mike', city: 'Iron Rails', dialogue: 'Checking the tracks. Safety first!', waypoints: [[168, -42], [173, -42], [168, -37], [173, -37]] },

    // Volcano Peak
    { name: 'Volta', city: 'Volcano', dialogue: 'Beware the hot springs! But beautiful view, eh?', waypoints: [[-50, 80], [-45, 80], [-50, 85], [-55, 85]] },
    { name: 'Ashton', city: 'Volcano', dialogue: 'The volcano is dormant... for now.', waypoints: [[-48, 82], [-53, 82], [-48, 87], [-53, 87]] },

    // Sky Terminal
    { name: 'Captain Sky', city: 'Sky Terminal', dialogue: 'Welcome aboard! Destination: anywhere in the sky!', waypoints: [[170, 80], [175, 80], [170, 85], [165, 85]] },
    { name: 'Iris', city: 'Sky Terminal', dialogue: 'Next flight departs in 30 minutes. Board now!', waypoints: [[172, 78], [177, 78], [172, 83], [167, 83]] },
    { name: 'Leo', city: 'Sky Terminal', dialogue: 'Luggage check complete. Have a safe flight!', waypoints: [[168, 82], [173, 82], [168, 87], [173, 87]] },

    // Ancient Forest
    { name: 'Elara', city: 'Ancient Forest', dialogue: 'The forest whispers ancient secrets...', waypoints: [[10, 180], [15, 180], [10, 185], [5, 185]] },
    { name: 'Ranger Kai', city: 'Ancient Forest', dialogue: 'Lost in the woods? I can guide you.', waypoints: [[12, 182], [17, 182], [12, 187], [7, 187]] },

    // Neon Metro
    { name: 'Nova', city: 'Neon Metro', dialogue: 'Welcome to the future! Neon lights, digital dreams.', waypoints: [[180, 180], [185, 180], [180, 185], [175, 185]] },
    { name: 'Raze', city: 'Neon Metro', dialogue: 'Cyberpunk vibes all day long!', waypoints: [[182, 182], [187, 182], [182, 187], [177, 187]] },
    { name: 'Luna', city: 'Neon Metro', dialogue: 'The neon glow never sleeps.', waypoints: [[178, 178], [183, 178], [178, 183], [173, 183]] },

    // Crystal Caves
    { name: 'Gemma', city: 'Crystal Caves', dialogue: 'These crystals are millions of years old!', waypoints: [[-50, 300], [-45, 300], [-50, 305], [-55, 305]] },
    { name: 'Flint', city: 'Crystal Caves', dialogue: 'Mining for the rarest crystals.', waypoints: [[-48, 302], [-53, 302], [-48, 307], [-53, 307]] },

    // Shadow HQ
    { name: 'Agent Fox', city: 'Shadow HQ', dialogue: 'We work in the shadows... for the light.', waypoints: [[170, 300], [175, 300], [170, 305], [165, 305]] },
    { name: 'Cipher', city: 'Shadow HQ', dialogue: 'All intelligence classified. Move along.', waypoints: [[172, 298], [177, 298], [172, 303], [167, 303]] },
  ], [])

  return (
    <group>
      {npcData.map((npc, i) => (
        <NPC
          key={`npc-${i}`}
          id={i}
          name={npc.name}
          position={[npc.waypoints[0][0], 0.1, npc.waypoints[0][1]]}
          waypoints={npc.waypoints}
          variant={i % 5}
          dialogue={npc.dialogue}
        />
      ))}
    </group>
  )
}

import { useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../../game/store/useGameStore'
import { CITIES } from '../../game/cityData'

const WALK_SPEED   = 6
const VEHICLE_SPEED = 14
const CAM_LERP     = 0.07
const ROT_SPEED    = 3.0
const WORLD_HALF   = 350
const GRAVITY      = 9.8
const TERRAIN_SCALE = 500 / 100 // world size / segments

const _camPos = new THREE.Vector3()
const _camTgt = new THREE.Vector3()

// Seeded pseudo-random (matches Environment.jsx)
function seededRand(seed) {
  const x = Math.sin(seed + 1) * 43758.5453123
  return x - Math.floor(x)
}

// Generate same tree positions as Environment for collision detection
function generateTreeCollisions() {
  const trees = []
  const WORLD_HALF = 350
  
  // Forest cluster 1: Ancient Forest area (around 10, 180)
  for (let i = 0; i < 50; i++) {
    const angle = seededRand(i * 1.1) * Math.PI * 2
    const dist = 15 + seededRand(i * 2.2) * 25
    const x = 10 + Math.cos(angle) * dist
    const z = 180 + Math.sin(angle) * dist
    const scale = 0.8 + seededRand(i * 1.3) * 0.8
    const variant = Math.floor(seededRand(i * 3.3) * 3)

    if (Math.abs(x) < 240 && Math.abs(z) < 240) {
      const trunkRadius = (0.12 + variant * 0.03) * scale
      trees.push({ x, z, radius: trunkRadius })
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

    if (Math.abs(x) < 240 && Math.abs(z) < 240) {
      const trunkRadius = (0.12 + variant * 0.03) * scale
      trees.push({ x, z, radius: trunkRadius })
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

    if (Math.abs(x) < 240 && Math.abs(z) < 240) {
      const trunkRadius = (0.12 + variant * 0.03) * scale
      trees.push({ x, z, radius: trunkRadius })
    }
  }

  // Scattered trees in open areas
  for (let i = 130; i < 200; i++) {
    const x = (seededRand(i * 3.1) - 0.5) * WORLD_HALF * 1.8
    const z = (seededRand(i * 7.3) - 0.5) * WORLD_HALF * 1.8
    const scale = 0.6 + seededRand(i * 11.7) * 1.0
    const variant = Math.floor(seededRand(i * 5.3) * 3)

    // Skip city zones and river
    const skipRiver = Math.abs(x) < 8
    const skipCities = [
      [50, 50], [270, 50], [50, 170], [270, 170],
      [110, 270], [280, 270], [50, 390], [270, 390]
    ].some(([cx, cz]) => {
      const wcx = cx - 100
      const wcz = cz - 90
      return Math.abs(x - wcx) < 18 && Math.abs(z - wcz) < 18
    })

    if (!skipRiver && !skipCities && Math.abs(x) < 240 && Math.abs(z) < 240) {
      const trunkRadius = (0.12 + variant * 0.03) * scale
      trees.push({ x, z, radius: trunkRadius })
    }
  }

  return trees
}

// Check collision with trees
function checkTreeCollision(px, pz, trees, playerRadius) {
  for (const tree of trees) {
    const dx = px - tree.x
    const dz = pz - tree.z
    const dist = Math.sqrt(dx * dx + dz * dz)
    const minDist = tree.radius + playerRadius
    
    if (dist < minDist) {
      return { colliding: true }
    }
  }
  return { colliding: false }
}

// Check collision with buildings (cities)
function checkBuildingCollision(px, pz, playerRadius = 0.4) {
  // City positions (in world coordinates after offset)
  const cities = [
    { x: 50 - 100, z: 50 - 90, radius: 12 },     // Warehouse
    { x: 270 - 100, z: 50 - 90, radius: 12 },    // Iron Rails
    { x: 50 - 100, z: 170 - 90, radius: 12 },    // Volcano
    { x: 270 - 100, z: 170 - 90, radius: 12 },   // Sky Terminal
    { x: 110 - 100, z: 270 - 90, radius: 12 },   // Ancient Forest
    { x: 280 - 100, z: 270 - 90, radius: 12 },   // Neon Metro
    { x: 50 - 100, z: 390 - 90, radius: 12 },    // Crystal Caves
    { x: 270 - 100, z: 390 - 90, radius: 12 },   // Shadow HQ
  ]
  
  for (const city of cities) {
    const dx = px - city.x
    const dz = pz - city.z
    const dist = Math.sqrt(dx * dx + dz * dz)
    const minDist = city.radius + playerRadius
    
    if (dist < minDist) {
      return { colliding: true }
    }
  }
  return { colliding: false }
}

// Noise function — matches Terrain.jsx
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

// Helper — reads keys from store without closure staleness
function key(k) {
  return !!useGameStore.getState().keys[k]
}

export default function Player() {
  const playerRef  = useRef()
  const walkTick   = useRef(0)
  const carAngle   = useRef(0)
  const wheelRot   = useRef(0)
  const velocityY  = useRef(0)
  const treesRef   = useRef(generateTreeCollisions()) // Generate tree collisions once
  const wFL = useRef(), wFR = useRef(), wBL = useRef(), wBR = useRef()

  const { camera } = useThree()
  const vehicleMode  = useGameStore((s) => s.vehicleMode)
  const popupOpen    = useGameStore((s) => s.popupOpen)
  const setPlayerPos = useGameStore((s) => s.setPlayerPosition)
  const setNearby    = useGameStore((s) => s.setNearbyCity)

  useEffect(() => {
    // Start at Warehouse District
    camera.position.set(50 - 100, 9, 50 - 90)
    camera.lookAt(50 - 100, 0, 50 - 90 - 10)
  }, [])

  useFrame((_, delta) => {
    if (!playerRef.current) return
    const dt = Math.min(delta, 0.05)

    if (!popupOpen) {
      if (vehicleMode) moveCar(dt)
      else movefoot(dt)
    }

    // Apply gravity and terrain collision
    const p = playerRef.current.position
    const terrainH = getTerrainHeight(p.x, p.z)
    const playerHeight = vehicleMode ? 0.76 : 1.0
    const targetY = terrainH + playerHeight

    // Smooth vertical movement with gravity
    if (p.y < targetY) {
      velocityY.current = Math.sqrt(Math.max(0, (targetY - p.y) * GRAVITY * 2))
      p.y = Math.min(p.y + velocityY.current * dt, targetY)
    } else if (p.y > targetY) {
      velocityY.current -= GRAVITY * dt
      p.y = Math.max(p.y + velocityY.current * dt, targetY)
    } else {
      velocityY.current = 0
    }

    updateCamera(vehicleMode)

    setPlayerPos([p.x, p.y, p.z])

    // City proximity
    const near = CITIES.find((c) => {
      const cx = c.position[0] - 100
      const cz = c.position[2] - 90
      return Math.abs(p.x - cx) < 20 && Math.abs(p.z - cz) < 20
    }) || null
    setNearby(near)
  })

  function movefoot(dt) {
    const p = playerRef.current
    let moveForward = 0
    let turnAmount = 0
    
    // Movement and rotation controls
    if (key('arrowup')    || key('w')) moveForward += 1   // Move forward
    if (key('arrowdown')  || key('s')) moveForward -= 1   // Move backward
    if (key('arrowright') || key('d')) turnAmount -= 1    // Turn left
    if (key('arrowleft')  || key('a')) turnAmount += 1    // Turn right

    // Apply rotation
    if (turnAmount !== 0) {
      p.rotation.y += turnAmount * ROT_SPEED * dt
    }

    // Apply movement forward/backward in facing direction
    if (moveForward !== 0) {
      const facingAngle = p.rotation.y
      const forwardX = Math.sin(facingAngle)
      const forwardZ = Math.cos(facingAngle)
      
      const moveX = forwardX * moveForward
      const moveZ = forwardZ * moveForward
      
      const len = Math.sqrt(moveX * moveX + moveZ * moveZ)
      const spd = WALK_SPEED * dt
      const newX = Math.max(-WORLD_HALF, Math.min(WORLD_HALF, p.position.x + (moveX / len) * spd))
      const newZ = Math.max(-WORLD_HALF, Math.min(WORLD_HALF, p.position.z + (moveZ / len) * spd))
      
      // Move without collision detection for now
      p.position.x = newX
      p.position.z = newZ
      walkTick.current += spd * 3.5
    }
  }

  function moveCar(dt) {
    const p = playerRef.current
    let accel = 0, turn = 0
    if (key('arrowup')    || key('w')) accel += 1
    if (key('arrowdown')  || key('s')) accel -= 0.6
    if (key('arrowright') || key('d')) turn  -= 1
    if (key('arrowleft')  || key('a')) turn  += 1

    if (accel !== 0) carAngle.current += turn * ROT_SPEED * 0.5 * dt

    const spd = VEHICLE_SPEED * accel * dt
    const newX = Math.max(-WORLD_HALF, Math.min(WORLD_HALF, p.position.x + Math.sin(carAngle.current) * spd))
    const newZ = Math.max(-WORLD_HALF, Math.min(WORLD_HALF, p.position.z + Math.cos(carAngle.current) * spd))
    
    // Check tree collision with car radius 0.8
    const treeCollision = checkTreeCollision(newX, newZ, treesRef.current, 0.8)
    // Check building collision with car radius 0.8
    const buildingCollision = checkBuildingCollision(newX, newZ, 0.8)
    
    if (!treeCollision.colliding && !buildingCollision.colliding) {
      p.position.x = newX
      p.position.z = newZ
    }
    
    p.rotation.y = carAngle.current

    wheelRot.current += spd * 2.5
    ;[wFL, wFR, wBL, wBR].forEach((r) => { if (r.current) r.current.rotation.x = wheelRot.current })
  }

  function updateCamera(isVehicle) {
    const p = playerRef.current.position
    const angle = isVehicle ? carAngle.current : playerRef.current.rotation.y
    const dist  = isVehicle ? 18 : 13
    const height = isVehicle ? 12 : 9

    _camPos.set(
      p.x - Math.sin(angle) * dist,
      p.y + height,
      p.z - Math.cos(angle) * dist
    )
    camera.position.lerp(_camPos, CAM_LERP)
    _camTgt.set(p.x, p.y + 2, p.z)
    camera.lookAt(_camTgt)
  }

  // Start pos = Outside Warehouse District
  const sx = 50 - 100 - 20   // -70 (safely away from building)
  const sz = 50 - 90         // -40

  return (
    <group ref={playerRef} position={[sx, 0.1, sz]}>
      {vehicleMode
        ? <CarMesh wFL={wFL} wFR={wFR} wBL={wBL} wBR={wBR} />
        : <HumanMesh walkTick={walkTick} />
      }
    </group>
  )
}

// ── Human ──
function HumanMesh({ walkTick }) {
  const lArmRef = useRef(), rArmRef = useRef()
  const lLegRef = useRef(), rLegRef = useRef()
  const bodyRef = useRef()

  useFrame(() => {
    const t = walkTick.current
    const moving = Object.values(useGameStore.getState().keys).some(Boolean)
    const swing = moving ? t : 0
    if (lArmRef.current) lArmRef.current.rotation.x =  Math.sin(swing) * 0.45
    if (rArmRef.current) rArmRef.current.rotation.x = -Math.sin(swing) * 0.45
    if (lLegRef.current) lLegRef.current.rotation.x = -Math.sin(swing) * 0.5
    if (rLegRef.current) rLegRef.current.rotation.x =  Math.sin(swing) * 0.5
  })

  return (
    <group ref={bodyRef}>
      {/* shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.09, 0]}>
        <circleGeometry args={[0.4, 12]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.3} />
      </mesh>
      {/* torso */}
      <mesh castShadow position={[0, 1.0, 0]}>
        <boxGeometry args={[0.55, 0.65, 0.28]} />
        <meshLambertMaterial color="#2563eb" />
      </mesh>
      {/* belt */}
      <mesh position={[0, 0.7, 0]}>
        <boxGeometry args={[0.57, 0.1, 0.30]} />
        <meshLambertMaterial color="#8a6a30" />
      </mesh>
      {/* head */}
      <mesh castShadow position={[0, 1.56, 0]}>
        <boxGeometry args={[0.38, 0.38, 0.34]} />
        <meshLambertMaterial color="#f5c18a" />
      </mesh>
      {/* hair */}
      <mesh position={[0, 1.75, 0]}>
        <boxGeometry args={[0.40, 0.12, 0.36]} />
        <meshLambertMaterial color="#3a1a00" />
      </mesh>
      {/* eyes */}
      <mesh position={[-0.09, 1.57, 0.18]}>
        <boxGeometry args={[0.07, 0.07, 0.02]} />
        <meshBasicMaterial color="#0a0a0a" />
      </mesh>
      <mesh position={[0.09, 1.57, 0.18]}>
        <boxGeometry args={[0.07, 0.07, 0.02]} />
        <meshBasicMaterial color="#0a0a0a" />
      </mesh>
      {/* nose */}
      <mesh position={[0, 1.48, 0.18]}>
        <boxGeometry args={[0.04, 0.08, 0.03]} />
        <meshLambertMaterial color="#e8a876" />
      </mesh>
      {/* mouth */}
      <mesh position={[0, 1.38, 0.18]}>
        <boxGeometry args={[0.12, 0.03, 0.02]} />
        <meshBasicMaterial color="#8b5a5a" />
      </mesh>
      {/* arms */}
      <group ref={lArmRef} position={[-0.35, 1.1, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.16, 0.48, 0.16]} />
          <meshLambertMaterial color="#f5c18a" />
        </mesh>
      </group>
      <group ref={rArmRef} position={[0.35, 1.1, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.16, 0.48, 0.16]} />
          <meshLambertMaterial color="#f5c18a" />
        </mesh>
      </group>
      {/* legs */}
      <group ref={lLegRef} position={[-0.15, 0.55, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.22, 0.55, 0.22]} />
          <meshLambertMaterial color="#1e3a6a" />
        </mesh>
        <mesh castShadow position={[0, -0.35, 0.06]}>
          <boxGeometry args={[0.24, 0.14, 0.34]} />
          <meshLambertMaterial color="#0a0a14" />
        </mesh>
      </group>
      <group ref={rLegRef} position={[0.15, 0.55, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.22, 0.55, 0.22]} />
          <meshLambertMaterial color="#1e3a6a" />
        </mesh>
        <mesh castShadow position={[0, -0.35, 0.06]}>
          <boxGeometry args={[0.24, 0.14, 0.34]} />
          <meshLambertMaterial color="#0a0a14" />
        </mesh>
      </group>
    </group>
  )
}

// ── Car ──
function Wheel({ wRef, x, z }) {
  return (
    <group ref={wRef} position={[x, 0.28, z]}>
      <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.28, 0.28, 0.22, 12]} />
        <meshLambertMaterial color="#1a1a26" />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.17, 0.17, 0.24, 8]} />
        <meshLambertMaterial color="#8a8a9a" />
      </mesh>
    </group>
  )
}

function CarMesh({ wFL, wFR, wBL, wBR }) {
  return (
    <group>
      {/* shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} scale={[1.1, 1, 0.6]}>
        <circleGeometry args={[1, 16]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.28} />
      </mesh>
      {/* body */}
      <mesh castShadow position={[0, 0.38, 0]}>
        <boxGeometry args={[1.5, 0.36, 3.0]} />
        <meshLambertMaterial color="#c0392b" />
      </mesh>
      {/* cabin */}
      <mesh castShadow position={[0, 0.72, -0.1]}>
        <boxGeometry args={[1.28, 0.38, 1.6]} />
        <meshLambertMaterial color="#8a1f1a" />
      </mesh>
      {/* windscreen */}
      <mesh position={[0, 0.76, 0.72]}>
        <boxGeometry args={[1.1, 0.32, 0.06]} />
        <meshBasicMaterial color="#88c8f0" transparent opacity={0.55} />
      </mesh>
      {/* hood */}
      <mesh castShadow position={[0, 0.42, 1.3]}>
        <boxGeometry args={[1.45, 0.18, 0.5]} />
        <meshLambertMaterial color="#c0392b" />
      </mesh>
      {/* headlights */}
      <mesh position={[-0.5, 0.42, 1.56]}>
        <boxGeometry args={[0.3, 0.14, 0.06]} />
        <meshBasicMaterial color="#fff8d0" />
      </mesh>
      <mesh position={[0.5, 0.42, 1.56]}>
        <boxGeometry args={[0.3, 0.14, 0.06]} />
        <meshBasicMaterial color="#fff8d0" />
      </mesh>
      {/* tail lights */}
      <mesh position={[-0.5, 0.42, -1.56]}>
        <boxGeometry args={[0.28, 0.12, 0.06]} />
        <meshBasicMaterial color="#ff2828" />
      </mesh>
      <mesh position={[0.5, 0.42, -1.56]}>
        <boxGeometry args={[0.28, 0.12, 0.06]} />
        <meshBasicMaterial color="#ff2828" />
      </mesh>
      {/* wheels */}
      <Wheel wRef={wFL} x={-0.78} z={ 1.0} />
      <Wheel wRef={wFR} x={ 0.78} z={ 1.0} />
      <Wheel wRef={wBL} x={-0.78} z={-1.0} />
      <Wheel wRef={wBR} x={ 0.78} z={-1.0} />
    </group>
  )
}

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Modern building with glass, concrete, and architectural details
 */
function ModernBuilding({ x, z, width, depth, height, color, style, locked }) {
  const actualColor = locked ? '#2a2840' : color
  
  const windowColor = locked ? '#0e0e1a' : '#1a1a2e'
  const glassColor = locked ? '#0e0e1a' : '#4da6ff'

  // Calculate building parameters
  const floors = Math.max(1, Math.floor(height / 3))
  const fh = height / floors
  const wCols = Math.max(2, Math.floor(width / 1.5))

  // Windows
  const windows = []
  for (let r = 0; r < floors; r++) {
    for (let c = 0; c < wCols; c++) {
      const lit = (r + c) % 2 === 0
      windows.push(
        <mesh
          key={`w-${r}-${c}`}
          position={[
            x - width / 2 + 0.6 + c * (width / wCols),
            z + r * fh + fh * 0.5,
            depth / 2 + 0.02,
          ]}
        >
          <boxGeometry args={[0.6, fh * 0.6, 0.04]} />
          <meshBasicMaterial
            color={lit ? glassColor : '#0a0a14'}
            transparent
            opacity={lit ? 0.7 : 0.2}
          />
        </mesh>
      )
      
      // Window frame
      windows.push(
        <mesh
          key={`f-${r}-${c}`}
          position={[
            x - width / 2 + 0.6 + c * (width / wCols),
            z + r * fh + fh * 0.5,
            depth / 2 + 0.03,
          ]}
        >
          <boxGeometry args={[0.68, fh * 0.68, 0.02]} />
          <meshLambertMaterial color={locked ? '#1a1828' : '#4a4a5a'} />
        </mesh>
      )
    }
  }

  // Roof detail
  const roofElements = []
  if (!locked) {
    roofElements.push(
      <mesh key="roof" position={[x, z + height + 0.1, depth / 2]} castShadow>
        <boxGeometry args={[width, 0.3, depth]} />
        <meshLambertMaterial color={actualColor} />
      </mesh>
    )
  }

  // Base/ground detail
  const baseElements = []
  baseElements.push(
    <mesh key="base" position={[x, z + 0.2, depth / 2]}>
      <boxGeometry args={[width + 0.4, 0.4, depth + 0.4]} />
      <meshLambertMaterial color={locked ? '#1a1828' : '#1a1a2e'} />
    </mesh>
  )

  return (
    <group>
      {/* Main building body */}
      <mesh
        position={[x, z + height / 2, depth / 2]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width, height, depth]} />
        <meshLambertMaterial color={actualColor} />
      </mesh>
      
      {/* Building details */}
      {baseElements}
      {roofElements}
      
      {/* Corner pillars for detail */}
      {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map((corner, i) => (
        <mesh
          key={`pillar-${i}`}
          position={[
            x + corner[0] * (width / 2 - 0.15),
            z + height / 2,
            depth / 2 + corner[1] * (depth / 2 - 0.15),
          ]}
          castShadow
        >
          <boxGeometry args={[0.25, height, 0.25]} />
          <meshLambertMaterial color={locked ? '#1a1828' : '#1a1a2e'} />
        </mesh>
      ))}
      
      {/* Windows */}
      {windows}
    </group>
  )
}

/**
 * Train station building - long and modern
 */
function TrainStation({ x, z, locked }) {
  const color = locked ? '#2a2840' : '#60a5fa'
  const winColor = locked ? '#0e0e1a' : '#4da6ff'
  
  return (
    <group>
      {/* Main canopy structure */}
      <mesh position={[x, z + 2.5, 0]} castShadow>
        <boxGeometry args={[14, 5, 6]} />
        <meshLambertMaterial color={color} />
      </mesh>
      
      {/* Support columns */}
      {[-6, -2, 2, 6].map((px, i) => (
        <mesh key={`col-${i}`} position={[x + px, z + 1.25, 0]} castShadow>
          <boxGeometry args={[0.8, 2.5, 0.8]} />
          <meshLambertMaterial color={'#1a1a2e'} />
        </mesh>
      ))}
      
      {/* Large windows on sides */}
      {[[-3, -1.5], [-1, -1.5], [1, -1.5], [3, -1.5]].map((pos, i) => (
        <mesh key={`win-${i}`} position={[x + pos[0], z + 3, pos[1] * 3.1]}>
          <boxGeometry args={[1.8, 3, 0.08]} />
          <meshBasicMaterial color={winColor} transparent opacity={0.6} />
        </mesh>
      ))}
    </group>
  )
}

/**
 * Cyberpunk-style tall building
 */
function CyberpunkTower({ x, z, height, color, locked }) {
  const actualColor = locked ? '#2a2840' : color
  const width = 4
  const depth = 4
  
  const windows = []
  const floors = Math.ceil(height / 2.5)
  
  for (let f = 0; f < floors; f++) {
    for (let i = 0; i < 4; i++) {
      const lit = (f + i) % 3 !== 0
      const y = z + (f * 2.5) + 1.25
      
      if (i === 0) { // front
        windows.push(
          <mesh key={`w${f}-${i}`} position={[x - 1.5, y, depth / 2 + 0.01]}>
            <boxGeometry args={[0.8, 1.8, 0.02]} />
            <meshBasicMaterial color={lit ? '#00ffff' : '#001a1a'} transparent opacity={lit ? 0.8 : 0.2} />
          </mesh>
        )
        windows.push(
          <mesh key={`w${f}-${i}b`} position={[x + 1.5, y, depth / 2 + 0.01]}>
            <boxGeometry args={[0.8, 1.8, 0.02]} />
            <meshBasicMaterial color={lit ? '#00ffff' : '#001a1a'} transparent opacity={lit ? 0.8 : 0.2} />
          </mesh>
        )
      } else if (i === 1) { // right
        windows.push(
          <mesh key={`w${f}-${i}`} position={[x + width / 2 + 0.01, y, z - 1.5]}>
            <boxGeometry args={[0.02, 1.8, 0.8]} />
            <meshBasicMaterial color={lit ? '#00ffff' : '#001a1a'} transparent opacity={lit ? 0.8 : 0.2} />
          </mesh>
        )
        windows.push(
          <mesh key={`w${f}-${i}b`} position={[x + width / 2 + 0.01, y, z + 1.5]}>
            <boxGeometry args={[0.02, 1.8, 0.8]} />
            <meshBasicMaterial color={lit ? '#00ffff' : '#001a1a'} transparent opacity={lit ? 0.8 : 0.2} />
          </mesh>
        )
      }
    }
  }
  
  return (
    <group>
      <mesh position={[x, z + height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshLambertMaterial color={actualColor} />
      </mesh>
      {windows}
      {/* Top antenna */}
      <mesh position={[x, z + height + 0.5, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.1, 1.2, 6]} />
        <meshLambertMaterial color={'#ff00ff'} />
      </mesh>
    </group>
  )
}

/**
 * Airport terminal building
 */
function AirportTerminal({ x, z, locked }) {
  const color = locked ? '#2a2840' : '#34d399'
  const winColor = locked ? '#0e0e1a' : '#4da6ff'
  
  return (
    <group>
      {/* Main curved-looking terminal (3 segments) */}
      <mesh position={[x, z + 1.75, 0]} castShadow>
        <boxGeometry args={[12, 3.5, 5]} />
        <meshLambertMaterial color={color} />
      </mesh>
      
      {/* Control tower */}
      <mesh position={[x + 5, z + 4, 0]} castShadow>
        <boxGeometry args={[2.5, 8, 2.5]} />
        <meshLambertMaterial color={color} />
      </mesh>
      
      {/* Tower windows */}
      {[0, 1.5, 3, 4.5, 6].map((h, i) => (
        <mesh key={`tower-w-${i}`} position={[x + 5, z + 2 + h, 1.5]}>
          <boxGeometry args={[0.8, 0.8, 0.08]} />
          <meshBasicMaterial color={winColor} transparent opacity={0.6} />
        </mesh>
      ))}
      
      {/* Large terminal windows */}
      {[-3, 0, 3].map((px, i) => (
        <mesh key={`term-w-${i}`} position={[x + px, z + 3, 2.6]}>
          <boxGeometry args={[2.5, 2.5, 0.08]} />
          <meshBasicMaterial color={winColor} transparent opacity={0.5} />
        </mesh>
      ))}
    </group>
  )
}

/**
 * Industrial warehouse
 */
function IndustrialWarehouse({ x, z, locked }) {
  const color = locked ? '#2a2840' : '#fb923c'
  
  return (
    <group>
      {/* Large warehouse box */}
      <mesh position={[x, z + 2.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[10, 5, 8]} />
        <meshLambertMaterial color={color} />
      </mesh>
      
      {/* Roof trusses visible */}
      <mesh position={[x, z + 5.2, 0]}>
        <boxGeometry args={[10.2, 0.4, 8.2]} />
        <meshLambertMaterial color={'#3a2a1a'} />
      </mesh>
      
      {/* Loading dock */}
      <mesh position={[x - 5, z + 0.5, 3.5]} castShadow>
        <boxGeometry args={[2, 1, 1.5]} />
        <meshLambertMaterial color={'#2a2030'} />
      </mesh>
      
      {/* Ventilation shafts */}
      {[[-2, 1], [2, 0], [0, -2]].map((pos, i) => (
        <mesh key={`vent-${i}`} position={[x + pos[0], z + 5.4, pos[1]]}>
          <cylinderGeometry args={[0.3, 0.3, 0.8, 6]} />
          <meshLambertMaterial color={'#4a4a5a'} />
        </mesh>
      ))}
    </group>
  )
}

/**
 * CityBlock — renders a city's buildings + floating label + emoji
 */
export default function CityBlock({ city }) {
  const groupRef = useRef()
  const labelRef = useRef()
  const locked = !city.unlocked
  const accent = locked ? '#3a3858' : city.accent

  // Bob the emoji label
  useFrame(({ clock }) => {
    if (labelRef.current) {
      labelRef.current.position.y = 12 + Math.sin(clock.getElapsedTime() * 1.2 + city.id) * 0.4
    }
  })

  const [cx, , cz] = city.position

  // Render different building styles per city type
  const renderBuildings = () => {
    switch (city.style) {
      case 'industrial':
        return (
          <>
            <IndustrialWarehouse x={0} z={0} locked={locked} />
            <ModernBuilding x={8} z={0} width={4} depth={4} height={4} color={accent} style={city.style} locked={locked} />
            <ModernBuilding x={-8} z={0} width={3.5} depth={3.5} height={3.5} color={accent} style={city.style} locked={locked} />
          </>
        )
      case 'railway':
        return (
          <>
            <TrainStation x={0} z={0} locked={locked} />
            <ModernBuilding x={0} z={-4} width={3} depth={3} height={7} color={accent} style={city.style} locked={locked} />
          </>
        )
      case 'airport':
        return (
          <>
            <AirportTerminal x={0} z={0} locked={locked} />
          </>
        )
      case 'cyberpunk':
        return (
          <>
            <CyberpunkTower x={0} z={0} height={12} color={accent} locked={locked} />
            <CyberpunkTower x={6} z={1} height={8} color={accent} locked={locked} />
            <CyberpunkTower x={-6} z={0.5} height={7} color={accent} locked={locked} />
          </>
        )
      case 'volcano':
        return (
          <>
            <ModernBuilding x={-3} z={0} width={4} depth={3} height={3} color={accent} style={city.style} locked={locked} />
            <ModernBuilding x={4} z={0} width={3} depth={3} height={2.5} color={accent} style={city.style} locked={locked} />
          </>
        )
      case 'forest':
        return (
          <>
            <ModernBuilding x={0} z={0} width={5} depth={4} height={4} color={accent} style={city.style} locked={locked} />
            <ModernBuilding x={6} z={1} width={3} depth={3} height={3} color={accent} style={city.style} locked={locked} />
          </>
        )
      case 'cave':
        return (
          <>
            <ModernBuilding x={0} z={0} width={7} depth={5} height={4} color={accent} style={city.style} locked={locked} />
            <ModernBuilding x={8} z={0} width={3} depth={3} height={3} color={accent} style={city.style} locked={locked} />
          </>
        )
      case 'spy':
        return (
          <>
            <ModernBuilding x={0} z={0} width={6} depth={5} height={9} color={accent} style={city.style} locked={locked} />
            <ModernBuilding x={8} z={0.5} width={3} depth={3} height={7} color={accent} style={city.style} locked={locked} />
            <ModernBuilding x={-7} z={0.5} width={2.5} depth={2.5} height={6} color={accent} style={city.style} locked={locked} />
          </>
        )
      default:
        return (
          <ModernBuilding x={0} z={0} width={5} depth={5} height={5} color={accent} style={city.style} locked={locked} />
        )
    }
  }

  return (
    <group ref={groupRef} position={[cx - 100, 0, cz - 90]}>
      {/* Ground pad */}
      <mesh receiveShadow position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[14, 16]} />
        <meshLambertMaterial color={locked ? '#1a1830' : '#2a2040'} />
      </mesh>

      {/* Buildings */}
      {renderBuildings()}

      {/* Perimeter fence/wall */}
      {[0, 1, 2, 3].map((side) => {
        const isX = side < 2
        const sign = side % 2 === 0 ? 1 : -1
        return (
          <mesh
            key={side}
            castShadow
            position={[
              isX ? sign * 15 : 0,
              0.4,
              isX ? 0 : sign * 15,
            ]}
            rotation={[0, isX ? 0 : Math.PI / 2, 0]}
          >
            <boxGeometry args={[30, 0.8, 0.3]} />
            <meshLambertMaterial color={locked ? '#1a1828' : `${accent}44`} />
          </mesh>
        )
      })}

      {/* Floating beacon — pulsing sphere above city */}
      <group ref={labelRef} position={[0, 12, 0]}>
        {/* Outer glow ring */}
        <mesh>
          <torusGeometry args={[1.2, 0.15, 8, 24]} />
          <meshBasicMaterial color={locked ? '#3a3858' : accent} transparent opacity={locked ? 0.3 : 0.7} />
        </mesh>
        {/* Center orb */}
        <mesh>
          <sphereGeometry args={[0.5, 10, 10]} />
          <meshBasicMaterial color={locked ? '#2a2840' : accent} transparent opacity={locked ? 0.4 : 0.9} />
        </mesh>

      </group>
    </group>
  )
}

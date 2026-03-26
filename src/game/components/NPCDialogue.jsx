import { useGameStore } from '../store/useGameStore'

// NPC data matching NPCs.jsx
const NPC_DATA = [
  // Warehouse District
  { name: 'Marcus', pos: [-50, -40], dialogue: 'Welcome to the warehouse. We ship goods worldwide!' },
  { name: 'Elena', pos: [-48, -42], dialogue: 'Looking for supplies? Check our inventory.' },
  { name: 'Jake', pos: [-50, -45], dialogue: 'Cargo loading in progress.' },

  // Iron Rails
  { name: 'Thomas', pos: [170, -40], dialogue: 'All aboard! Trains depart every hour.' },
  { name: 'Sarah', pos: [172, -38], dialogue: 'Ticket sales at the counter. Next train in 10 minutes!' },
  { name: 'Mike', pos: [168, -42], dialogue: 'Checking the tracks. Safety first!' },

  // Volcano Peak
  { name: 'Volta', pos: [-50, 80], dialogue: 'Beware the hot springs! But beautiful view, eh?' },
  { name: 'Ashton', pos: [-48, 82], dialogue: 'The volcano is dormant... for now.' },

  // Sky Terminal
  { name: 'Captain Sky', pos: [170, 80], dialogue: 'Welcome aboard! Destination: anywhere in the sky!' },
  { name: 'Iris', pos: [172, 78], dialogue: 'Next flight departs in 30 minutes. Board now!' },
  { name: 'Leo', pos: [168, 82], dialogue: 'Luggage check complete. Have a safe flight!' },

  // Ancient Forest
  { name: 'Elara', pos: [10, 180], dialogue: 'The forest whispers ancient secrets...' },
  { name: 'Ranger Kai', pos: [12, 182], dialogue: 'Lost in the woods? I can guide you.' },

  // Neon Metro
  { name: 'Nova', pos: [180, 180], dialogue: 'Welcome to the future! Neon lights, digital dreams.' },
  { name: 'Raze', pos: [182, 182], dialogue: 'Cyberpunk vibes all day long!' },
  { name: 'Luna', pos: [178, 178], dialogue: 'The neon glow never sleeps.' },

  // Crystal Caves
  { name: 'Gemma', pos: [-50, 300], dialogue: 'These crystals are millions of years old!' },
  { name: 'Flint', pos: [-48, 302], dialogue: 'Mining for the rarest crystals.' },

  // Shadow HQ
  { name: 'Agent Fox', pos: [170, 300], dialogue: 'We work in the shadows... for the light.' },
  { name: 'Cipher', pos: [172, 298], dialogue: 'All intelligence classified. Move along.' },
]

export default function NPCDialogue() {
  const playerPos = useGameStore((s) => s.playerPosition)

  // Find nearest NPC within dialogue distance
  let nearbyNPC = null
  const dialogueDistance = 15

  if (playerPos) {
    let minDist = Infinity
    for (const npc of NPC_DATA) {
      const dx = playerPos[0] - npc.pos[0]
      const dz = playerPos[2] - npc.pos[1]
      const dist = Math.sqrt(dx * dx + dz * dz)

      if (dist < dialogueDistance && dist < minDist) {
        minDist = dist
        nearbyNPC = npc
      }
    }
  }

  if (!nearbyNPC) return null

  return (
    <div className="fixed bottom-20 left-1/2 transform -translate-x-1/2 bg-black/80 border-2 border-cyan-400 rounded-lg p-4 max-w-md text-white">
      <div className="text-lg font-bold text-cyan-400 mb-2">{nearbyNPC.name}</div>
      <div className="text-base italic">{nearbyNPC.dialogue}</div>
      <div className="text-xs text-gray-400 mt-2">[Move away to close dialogue]</div>
    </div>
  )
}

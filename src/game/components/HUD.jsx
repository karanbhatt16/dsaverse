import { useGameStore } from '../store/useGameStore'
import NPCDialogue from './NPCDialogue'

export default function HUD() {
  const xp          = useGameStore((s) => s.xp)
  const level       = useGameStore((s) => s.level)
  const vehicleMode = useGameStore((s) => s.vehicleMode)
  const nearbyCity  = useGameStore((s) => s.nearbyCity)

  const RANK = ['APPRENTICE','NOVICE','CODER','ADEPT','EXPERT','MASTER','LEGEND']
  const rank = RANK[Math.min(level - 1, RANK.length - 1)]

  return (
    <div className="fixed inset-0 pointer-events-none z-10 select-none">

      {/* Top-left panel */}
      <div className="absolute top-3 left-3 flex flex-col gap-2">
        <div className="bg-[rgba(4,6,16,0.88)] border border-[#1e3a5f] px-3 py-2 backdrop-blur-sm">
          <p className="pixel-font text-[6px] text-[#c8d0e0] leading-6 tracking-wider">
            ★ XP <span className="text-[#f5c842]">{xp.toLocaleString()}</span>
            &nbsp;&nbsp;
            LV <span className="text-[#f5c842]">{level}</span>
          </p>
          <p className="pixel-font text-[6px] text-[#4a5a7a] tracking-widest">{rank}</p>
        </div>

        <div className="bg-[rgba(4,6,16,0.88)] border border-[#1e3a5f] px-3 py-2 backdrop-blur-sm">
          <p className="pixel-font text-[6px] text-[#c8d0e0] leading-6 tracking-wider">
            MODE{' '}
            <span className={vehicleMode ? 'text-[#60a5fa]' : 'text-[#3ddc84]'}>
              {vehicleMode ? 'SPORTS CAR' : 'ON FOOT'}
            </span>
          </p>
          <p className="pixel-font text-[6px] text-[#4a5a7a] tracking-widest">
            PRESS <span className="text-[#f5c842]">V</span> TO SWITCH
          </p>
        </div>
      </div>

      {/* Proximity prompt */}
      {nearbyCity && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 animate-pulse">
          <div className="bg-[rgba(4,6,16,0.92)] border border-[#f5c842] px-5 py-2">
            <p className="pixel-font text-[7px] text-[#f5c842] tracking-widest text-center whitespace-nowrap">
              {nearbyCity.emoji}&nbsp;
              <span style={{ color: nearbyCity.accent }}>{nearbyCity.name}</span>
              &nbsp;— PRESS <span className="text-white">E</span>
            </p>
          </div>
        </div>
      )}

      {/* NPC Dialogue */}
      <NPCDialogue />

      {/* Controls bar */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2">
        <div className="bg-[rgba(4,6,16,0.75)] border border-[#1e3a5f] px-4 py-1.5">
          <p className="text-[11px] text-[#4a5a7a] tracking-widest whitespace-nowrap">
            WASD / ARROWS — MOVE &nbsp;|&nbsp; V — CAR &nbsp;|&nbsp; E — ENTER &nbsp;|&nbsp; ESC — CLOSE
          </p>
        </div>
      </div>
    </div>
  )
}

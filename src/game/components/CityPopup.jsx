import { useGameStore } from '../store/useGameStore'

const DIFF_STYLE = {
  visual:  { bg: 'rgba(74,158,255,0.12)',  text: '#4a9eff',  border: 'rgba(74,158,255,0.3)',  label: 'VISUAL' },
  easy:    { bg: 'rgba(61,220,132,0.10)',  text: '#3ddc84',  border: 'rgba(61,220,132,0.25)', label: 'EASY' },
  medium:  { bg: 'rgba(251,146,60,0.10)',  text: '#fb923c',  border: 'rgba(251,146,60,0.25)', label: 'MEDIUM' },
  hard:    { bg: 'rgba(255,71,87,0.10)',   text: '#f87171',  border: 'rgba(255,71,87,0.25)',  label: 'HARD' },
  boss:    { bg: 'rgba(168,85,247,0.12)',  text: '#a855f7',  border: 'rgba(168,85,247,0.35)', label: 'BOSS' },
}

export default function CityPopup() {
  const city      = useGameStore((s) => s.activeCity)
  const popupOpen = useGameStore((s) => s.popupOpen)
  const close     = useGameStore((s) => s.closeCityPopup)

  if (!city) return null

  const total = city.levels.reduce((s, l) => s + l.xp, 0)
  const accent = city.accent

  return (
    <div
      className={`fixed inset-0 z-20 flex items-center justify-center transition-all duration-200
        ${popupOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
      onClick={(e) => { if (e.target === e.currentTarget) close() }}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={close} />

      {/* Panel */}
      <div
        className={`relative z-10 w-[min(560px,94vw)] max-h-[82vh] overflow-y-auto
          bg-[#07090f] border-2 transition-transform duration-200
          ${popupOpen ? 'scale-100' : 'scale-95'}`}
        style={{ borderColor: accent }}
      >
        {/* Scanlines overlay */}
        <div className="absolute inset-0 pointer-events-none"
          style={{
            background: 'repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.06) 2px,rgba(0,0,0,0.06) 4px)',
            zIndex: 0
          }}
        />

        <div className="relative z-10 p-6">
          {/* Close */}
          <button
            onClick={close}
            className="absolute top-3 right-3 pixel-font text-[6px] px-2 py-1.5
              border border-[#1e3a5f] text-[#4a5a7a]
              hover:border-[#f87171] hover:text-[#f87171] transition-colors"
          >
            ✕ ESC
          </button>

          {/* Header */}
          <div className="flex justify-between items-start mb-4">
            <div>
              <span className="text-4xl">{city.emoji}</span>
              <p className="pixel-font text-[6px] tracking-[2px] mt-1" style={{ color: accent, opacity: 0.7 }}>
                CITY {String(city.id).padStart(2, '0')}
              </p>
              <h2 className="pixel-font text-[clamp(9px,2vw,12px)] text-[#e0e6f0] mt-1 leading-relaxed">
                {city.name}
              </h2>
              <p className="text-2xl mt-1" style={{ color: accent, letterSpacing: 2 }}>
                {city.topic}
              </p>
            </div>
            {city.unlocked ? (
              <span className="pixel-font text-[6px] px-2 py-1.5 bg-[rgba(61,220,132,0.1)] text-[#3ddc84] border border-[rgba(61,220,132,0.3)]">
                ▶ OPEN
              </span>
            ) : (
              <span className="pixel-font text-[6px] px-2 py-1.5 bg-[#0e1220] text-[#2a3a5a] border border-[#1a2540]">
                🔒 LOCKED
              </span>
            )}
          </div>

          {/* Description */}
          <p className="text-[15px] text-[#5a6a8a] leading-relaxed mb-3">{city.desc}</p>
          <p className="text-[13px] text-[#3a4a6a] mb-4">NPC: {city.npc}</p>

          {/* Missions */}
          <p className="pixel-font text-[6px] text-[#2a3a5a] tracking-[2px] mb-2">MISSIONS</p>
          <div className="flex flex-col gap-1.5 mb-5">
            {city.levels.map((lvl) => {
              const ds = DIFF_STYLE[lvl.d]
              return (
                <div
                  key={lvl.n}
                  className={`flex items-center gap-2 px-3 py-2 border text-[13px] transition-colors
                    hover:opacity-90 ${lvl.d === 'boss' ? 'bg-[rgba(168,85,247,0.06)] border-[rgba(168,85,247,0.2)]' : 'bg-[rgba(255,255,255,0.022)] border-[#131d2e]'}`}
                >
                  <span className="pixel-font text-[6px] text-[#2a3a5a] min-w-[20px]">
                    {lvl.d === 'boss' ? '⚔' : String(lvl.n).padStart(2, '0')}
                  </span>
                  <span className="flex-1 text-[#d8e0f0]">{lvl.t}</span>
                  <span
                    className="pixel-font text-[5px] px-1.5 py-1 whitespace-nowrap border"
                    style={{ background: ds.bg, color: ds.text, borderColor: ds.border }}
                  >
                    {ds.label}
                  </span>
                  <span className="text-[12px] text-[#7a6010] min-w-[56px] text-right">
                    <span className="text-[#f5c842]">{lvl.xp}</span> xp
                  </span>
                </div>
              )
            })}
          </div>

          {/* Footer */}
          <div className="border-t border-[#131d2e] pt-3 flex justify-between items-center">
            <div>
              <p className="text-[12px] text-[#2a3a5a]">CITY TOTAL XP</p>
              <p className="text-2xl text-[#f5c842]" style={{ textShadow: '0 0 10px rgba(245,200,66,0.3)' }}>
                ★ {total.toLocaleString()} XP
              </p>
            </div>
            {city.unlocked && (
              <button
                onClick={close}
                className="pixel-font text-[7px] px-4 py-2 text-black border-none cursor-pointer transition-opacity hover:opacity-85"
                style={{ background: accent }}
              >
                ▶ ENTER CITY
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

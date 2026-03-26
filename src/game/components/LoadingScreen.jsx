export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-50 bg-[#06080f] flex flex-col items-center justify-center gap-6">
      <div className="text-5xl animate-bounce">🌍</div>
      <div>
        <h1 className="pixel-font text-[10px] text-[#f5c842] tracking-widest text-center mb-3">
          DSAverse 3D
        </h1>
        <p className="pixel-font text-[6px] text-[#4a5a7a] tracking-widest text-center">
          LOADING WORLD...
        </p>
      </div>
      {/* Loading bar */}
      <div className="w-48 h-1.5 bg-[#1e3a5f] overflow-hidden">
        <div
          className="h-full bg-[#f5c842] animate-pulse"
          style={{ width: '65%' }}
        />
      </div>
      <p className="pixel-font text-[5px] text-[#2a3a5a] tracking-widest text-center">
        WASD TO MOVE • V FOR VEHICLE • E TO ENTER
      </p>
    </div>
  )
}

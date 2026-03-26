import { Suspense } from 'react'
import Scene from './3d/Scene'
import HUD from './game/components/HUD'
import CityPopup from './game/components/CityPopup'
import Minimap from './game/components/Minimap'
import LoadingScreen from './game/components/LoadingScreen'

export default function App() {
  return (
    <div className="w-full h-full relative overflow-hidden bg-[#06080f]">

      {/* 3D Canvas — full screen */}
      <Suspense fallback={<LoadingScreen />}>
        <Scene />
      </Suspense>

      {/* UI overlays */}
      <HUD />
      <Minimap />
      <CityPopup />
    </div>
  )
}

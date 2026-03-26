import { useEffect } from 'react'
import { useGameStore } from '../../game/store/useGameStore'

export function useKeyboard() {
  const setKey        = useGameStore((s) => s.setKey)
  const toggleVehicle = useGameStore((s) => s.toggleVehicle)
  const closeCityPopup = useGameStore((s) => s.closeCityPopup)
  const openCityPopup = useGameStore((s) => s.openCityPopup)

  useEffect(() => {
    const PREVENT = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ']

    const onDown = (e) => {
      if (PREVENT.includes(e.key)) e.preventDefault()
      setKey(e.key.toLowerCase(), true)

      if (e.key === 'v' || e.key === 'V') {
        const { popupOpen } = useGameStore.getState()
        if (!popupOpen) toggleVehicle()
      }
      if (e.key === 'e' || e.key === 'E' || e.key === 'Enter') {
        const { popupOpen, nearbyCity } = useGameStore.getState()
        if (!popupOpen && nearbyCity) openCityPopup(nearbyCity)
      }
      if (e.key === 'Escape') {
        closeCityPopup()
      }
    }

    const onUp = (e) => {
      setKey(e.key.toLowerCase(), false)
    }

    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    return () => {
      window.removeEventListener('keydown', onDown)
      window.removeEventListener('keyup', onUp)
    }
  }, [])
}

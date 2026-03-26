import { create } from 'zustand'

export const useGameStore = create((set, get) => ({
  playerPosition: [0, 0, 0],
  vehicleMode: false,
  xp: 0,
  level: 1,
  activeCity: null,
  popupOpen: false,
  nearbyCity: null,
  keys: {},

  setPlayerPosition: (pos) => set({ playerPosition: pos }),
  toggleVehicle: () => set((s) => ({ vehicleMode: !s.vehicleMode })),

  // Key helpers — always read fresh from store
  setKey: (key, val) => set((s) => ({ keys: { ...s.keys, [key]: val } })),
  isKeyDown: (key) => !!get().keys[key.toLowerCase()],

  setNearbyCity: (city) => set({ nearbyCity: city }),
  openCityPopup: (city) => set({ activeCity: city, popupOpen: true }),
  closeCityPopup: () => set({ popupOpen: false }),

  addXP: (amount) => set((s) => {
    const newXP = s.xp + amount
    return { xp: newXP, level: Math.floor(newXP / 500) + 1 }
  }),
}))

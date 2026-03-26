# DSAverse 3D — Setup Guide

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm run dev

# 3. Open in browser
http://localhost:5173
```

---

## Controls

| Key | Action |
|-----|--------|
| WASD / Arrow Keys | Move player |
| V | Toggle Sports Car / On Foot |
| E or Enter | Enter nearby city |
| ESC | Close popup |

---

## Project Structure

```
src/
├── 3d/
│   ├── components/
│   │   ├── Player.jsx       ← Human character + sports car + follow camera
│   │   ├── CityBlock.jsx    ← 3D city buildings per style (industrial, cyberpunk, etc.)
│   │   ├── Tree.jsx         ← Low-poly tree with idle sway + shake reaction
│   │   └── Rock.jsx         ← Low-poly rock cluster
│   ├── world/
│   │   ├── Environment.jsx  ← Sky, stars, fog, trees, rocks scatter
│   │   ├── Terrain.jsx      ← Procedural vertex-colored heightmap terrain
│   │   └── Lighting.jsx     ← Sun + hemisphere + fill lights + shadows
│   ├── systems/
│   │   └── useKeyboard.js   ← Input handler → Zustand store
│   └── Scene.jsx            ← Canvas + Suspense wrapper
│
├── game/
│   ├── cityData.js          ← All 8 city definitions (topics, levels, positions)
│   ├── store/
│   │   └── useGameStore.js  ← Zustand global state
│   └── components/
│       ├── HUD.jsx          ← XP bar, mode indicator, proximity prompt
│       ├── Minimap.jsx      ← Canvas-based top-down radar
│       ├── CityPopup.jsx    ← City detail panel with missions
│       └── LoadingScreen.jsx
│
├── App.jsx
├── main.jsx
└── index.css
```

---

## What's Built (Steps 1 & 2)

### Step 1 — Environment & Lighting ✅
- Procedural heightmap terrain with vertex colors (grass, mountains, water, lava, forest biomes)
- Sky (atmospheric scattering via drei's `<Sky>`)
- Stars, distance fog
- Directional sun with shadow map (2048×2048)
- Hemisphere sky/ground bounce light
- 320 procedurally placed trees with idle sway animation
- 120 rocks scattered across terrain
- Water plane for rivers and lakes
- All 8 city blocks with style-matched 3D buildings (industrial crane, cyberpunk skyscrapers, volcano cone, airport tower, etc.)
- Floating city labels that bob up/down
- Lock indicator for unreached cities

### Step 2 — Player Movement & Camera ✅
- **On-foot character**: animated arms, legs, torso with walk cycle
- **Sports car**: detailed model with spinning wheels, headlights, tail lights
- Smooth follow camera with lerp (different offset/FOV per mode)
- WASD + Arrow key input mapped to Zustand store
- Collision with world bounds
- Vehicle toggle (V key) with camera transition
- Proximity detection for all 8 cities
- City popup (E key) with full mission list

---

## Step 3 Preview (Next)

- NPC characters placed at each city entrance
- Dialogue system with multi-step conversations
- NPC proximity detection + "Press E to talk" prompt
- NPCs explain city topics and missions

---

## Dependencies

```json
{
  "@react-three/fiber": "^8.x",
  "@react-three/drei": "^9.x",
  "three": "^0.165",
  "zustand": "^4.x",
  "react": "^18.x",
  "tailwindcss": "^3.x"
}
```

---

## Performance Notes

- `dpr={[1, 1.5]}` — caps pixel ratio to 1.5 for performance
- Trees/rocks are instanced via `useMemo` — geometry reused
- Terrain uses vertex colors (no texture sampling)
- Shadow map covers 240×240 unit area centered on sun
- `useFrame` is used only in components that need per-frame updates

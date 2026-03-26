import { useEffect, useRef } from 'react'
import { useGameStore } from '../store/useGameStore'
import { CITIES } from '../cityData'

const MAP_W = 160
const MAP_H = 120
const WORLD = 200  // world units

export default function Minimap() {
  const canvasRef    = useRef()
  const playerPos    = useGameStore((s) => s.playerPosition)
  const vehicleMode  = useGameStore((s) => s.vehicleMode)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    ctx.clearRect(0, 0, MAP_W, MAP_H)

    // Background
    ctx.fillStyle = 'rgba(4,6,16,0.95)'
    ctx.fillRect(0, 0, MAP_W, MAP_H)

    const sx = MAP_W / WORLD
    const sy = MAP_H / WORLD

    // World origin offset (our world goes -100..100 on x, -90..90 on z)
    const toMapX = (wx) => (wx + 100) * sx
    const toMapY = (wz) => (wz + 90) * sy

    // Draw simple terrain hints
    ctx.fillStyle = '#0f2d4a'  // water
    ctx.fillRect(toMapX(-8), 0, 16 * sx, MAP_H)  // river

    ctx.fillStyle = '#1a4a28'
    ctx.fillRect(0, 0, MAP_W, MAP_H * 0.5)  // rough green area

    // Draw road lines
    ctx.strokeStyle = '#4a4030'
    ctx.lineWidth = 1.5
    // Vertical roads
    ctx.beginPath(); ctx.moveTo(toMapX(-78), 0); ctx.lineTo(toMapX(-78), MAP_H); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(toMapX(-10), 0); ctx.lineTo(toMapX(-10), MAP_H); ctx.stroke()
    // Horizontal roads
    ctx.beginPath(); ctx.moveTo(0, toMapY(-80)); ctx.lineTo(MAP_W, toMapY(-80)); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(0, toMapY(-36)); ctx.lineTo(MAP_W, toMapY(-36)); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(0, toMapY(10));  ctx.lineTo(MAP_W, toMapY(10));  ctx.stroke()

    // Draw cities
    CITIES.forEach((city) => {
      const mx = toMapX(city.position[0] - 100)
      const my = toMapY(city.position[2] - 90)
      ctx.fillStyle = city.unlocked ? city.accent : '#3a3858'
      ctx.beginPath()
      ctx.rect(mx - 5, my - 4, 10, 8)
      ctx.fill()
      ctx.strokeStyle = '#000'
      ctx.lineWidth = 0.5
      ctx.stroke()
    })

    // Draw player
    const px = toMapX(playerPos[0])
    const py = toMapY(playerPos[2])
    ctx.fillStyle = vehicleMode ? '#60a5fa' : '#f5c842'
    ctx.beginPath()
    ctx.arc(px, py, 3.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#000'
    ctx.lineWidth = 0.8
    ctx.stroke()

    // Viewport indicator
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'
    ctx.lineWidth = 0.5
    const vpW = (40 / WORLD) * MAP_W
    const vpH = (28 / WORLD) * MAP_H
    ctx.strokeRect(px - vpW / 2, py - vpH / 2, vpW, vpH)

  }, [playerPos, vehicleMode])

  return (
    <div className="fixed bottom-3 right-3 z-10 bg-[rgba(4,6,16,0.92)] border border-[#1e3a5f] p-1.5">
      <canvas ref={canvasRef} width={MAP_W} height={MAP_H} className="block" style={{ imageRendering: 'pixelated' }} />
      <p className="pixel-font text-[5px] text-[#4a5a7a] text-center mt-1 tracking-widest">WORLD MAP</p>
    </div>
  )
}

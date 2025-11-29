import { GAME_CONFIG, ANIMAL_TYPES, COLORS } from "./game-constants"
import type { GameState, Particle } from "./game-types"

export class GameRenderer {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private tileSize = 48
  private particleSystem: Particle[] = []

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.ctx = canvas.getContext("2d")!
    this.ctx.imageSmoothingEnabled = false
    this.ctx.imageSmoothingQuality = "high"
  }

  render(state: GameState, cameraX: number, cameraY: number) {
    this.drawSkyGradient(state)

    this.ctx.save()
    if (state.isNight) {
      this.ctx.globalAlpha = 0.4
      this.ctx.fillStyle = "#000000"
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)
    }
    this.ctx.restore()

    this.drawTerrain(cameraX, cameraY, state)

    this.drawWaters(cameraX, cameraY, state.gameTime)
    this.drawVegetation(cameraX, cameraY)

    state.items.forEach((item) => {
      this.drawItem(item, cameraX, cameraY)
    })

    state.animals
      .sort((a, b) => a.y - b.y)
      .forEach((animal) => {
        this.drawAnimal(animal, cameraX, cameraY)
      })

    this.drawPlayer(state.player, cameraX, cameraY)

    this.particleSystem.forEach((p) => this.drawParticle(p, cameraX, cameraY))
    this.particleSystem = this.particleSystem.filter((p) => p.life > 0)

    this.drawHUD(state)

    if (state.isNight) {
      this.drawVignette()
    }
  }

  private drawSkyGradient(state: GameState) {
    const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height)

    if (state.isNight) {
      gradient.addColorStop(0, "#0F1419")
      gradient.addColorStop(1, "#2A2E3E")
    } else {
      gradient.addColorStop(0, "#E8F4F8")
      gradient.addColorStop(1, "#B8D9E8")
    }

    this.ctx.fillStyle = gradient
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)
  }

  private drawTerrain(cameraX: number, cameraY: number, state: GameState) {
    const startX = Math.floor(cameraX / this.tileSize)
    const startY = Math.floor(cameraY / this.tileSize)
    const endX = startX + Math.ceil(this.canvas.width / this.tileSize) + 1
    const endY = startY + Math.ceil(this.canvas.height / this.tileSize) + 1

    for (let y = startY; y < endY; y++) {
      for (let x = startX; x < endX; x++) {
        const screenX = x * this.tileSize - cameraX
        const screenY = y * this.tileSize - cameraY

        const hash = (x * 73856093) ^ (y * 19349663)
        const noise = Math.abs(Math.sin(hash)) * 0.3

        let color = hash % 2 === 0 ? COLORS.GRASS_MEDIUM : COLORS.GRASS_LIGHT
        if (noise > 0.15) color = COLORS.GRASS_DARK

        this.ctx.fillStyle = color
        this.ctx.fillRect(screenX, screenY, this.tileSize, this.tileSize)

        this.ctx.strokeStyle = "rgba(0, 0, 0, 0.08)"
        this.ctx.lineWidth = 1
        this.ctx.strokeRect(screenX, screenY, this.tileSize, this.tileSize)
      }
    }
  }

  private drawWaters(cameraX: number, cameraY: number, gameTime: number) {
    const waterZones = [
      { x: 500, y: 400, radius: 120 },
      { x: 1400, y: 900, radius: 140 },
      { x: 800, y: 1400, radius: 110 },
      { x: 1900, y: 600, radius: 130 },
      { x: 300, y: 1200, radius: 100 },
    ]

    waterZones.forEach(({ x, y, radius }) => {
      const screenX = x - cameraX
      const screenY = y - cameraY

      const gradient = this.ctx.createRadialGradient(screenX, screenY, 0, screenX, screenY, radius)
      gradient.addColorStop(0, COLORS.WATER_LIGHT)
      gradient.addColorStop(0.7, COLORS.WATER_MEDIUM)
      gradient.addColorStop(1, COLORS.WATER_DARK)

      this.ctx.fillStyle = gradient
      this.ctx.beginPath()
      this.ctx.arc(screenX, screenY, radius, 0, Math.PI * 2)
      this.ctx.fill()

      const ripple = Math.sin(gameTime * 0.005) * 3
      this.ctx.strokeStyle = "rgba(255, 255, 255, 0.15)"
      this.ctx.lineWidth = 2
      this.ctx.beginPath()
      this.ctx.arc(screenX, screenY, radius - ripple, 0, Math.PI * 2)
      this.ctx.stroke()

      this.ctx.fillStyle = "rgba(255, 255, 255, 0.1)"
      this.ctx.beginPath()
      this.ctx.arc(screenX - radius * 0.3, screenY - radius * 0.3, radius * 0.3, 0, Math.PI * 2)
      this.ctx.fill()
    })
  }

  private drawVegetation(cameraX: number, cameraY: number) {
    const treePositions = [
      { x: 100, y: 100 },
      { x: 300, y: 200 },
      { x: 600, y: 150 },
      { x: 900, y: 300 },
      { x: 1200, y: 200 },
      { x: 1500, y: 400 },
      { x: 1800, y: 250 },
      { x: 2100, y: 350 },
      { x: 200, y: 800 },
      { x: 700, y: 1000 },
      { x: 1100, y: 1100 },
      { x: 1600, y: 900 },
      { x: 400, y: 1500 },
      { x: 900, y: 1600 },
      { x: 1400, y: 1400 },
      { x: 1900, y: 1550 },
      { x: 2200, y: 1200 },
    ]

    treePositions.forEach(({ x, y }) => {
      this.drawTree(x - cameraX, y - cameraY, 60)
    })
  }

  private drawTree(x: number, y: number, size: number) {
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.15)"
    this.ctx.beginPath()
    this.ctx.ellipse(x + size * 0.15, y + size * 0.3, size * 0.4, size * 0.1, 0, 0, Math.PI * 2)
    this.ctx.fill()

    this.ctx.fillStyle = COLORS.TREE_DARK
    this.ctx.fillRect(x - size * 0.15, y, size * 0.3, size * 0.5)

    this.ctx.fillStyle = COLORS.TREE_MEDIUM
    this.ctx.fillRect(x - size * 0.12, y + 2, size * 0.24, size * 0.48)

    this.ctx.fillStyle = COLORS.TREE_DARK
    this.ctx.beginPath()
    this.ctx.arc(x, y - size * 0.3, size * 0.55, 0, Math.PI * 2)
    this.ctx.fill()

    this.ctx.fillStyle = COLORS.TREE_MEDIUM
    this.ctx.beginPath()
    this.ctx.arc(x, y - size * 0.25, size * 0.5, 0, Math.PI * 2)
    this.ctx.fill()

    this.ctx.fillStyle = COLORS.TREE_LIGHT
    this.ctx.beginPath()
    this.ctx.arc(x, y - size * 0.2, size * 0.4, 0, Math.PI * 2)
    this.ctx.fill()

    this.ctx.fillStyle = "rgba(255, 255, 255, 0.1)"
    this.ctx.beginPath()
    this.ctx.arc(x - size * 0.15, y - size * 0.35, size * 0.2, 0, Math.PI * 2)
    this.ctx.fill()
  }

  private drawPlayer(player: any, cameraX: number, cameraY: number) {
    const screenX = player.x - cameraX
    const screenY = player.y - cameraY

    this.ctx.fillStyle = "rgba(0, 0, 0, 0.25)"
    this.ctx.beginPath()
    this.ctx.ellipse(screenX, screenY + 16, 16, 6, 0, 0, Math.PI * 2)
    this.ctx.fill()

    const bodyColors = ["#E8956F", "#D68055"]
    this.ctx.fillStyle = bodyColors[0]
    this.ctx.fillRect(screenX - 12, screenY - 8, 24, 20)

    this.ctx.fillStyle = bodyColors[1]
    this.ctx.fillRect(screenX - 10, screenY - 6, 20, 18)

    this.ctx.fillStyle = "#F5B89E"
    this.ctx.beginPath()
    this.ctx.arc(screenX, screenY - 18, 10, 0, Math.PI * 2)
    this.ctx.fill()

    this.ctx.strokeStyle = "#C48B6E"
    this.ctx.lineWidth = 1.5
    this.ctx.beginPath()
    this.ctx.arc(screenX, screenY - 18, 10, 0, Math.PI * 2)
    this.ctx.stroke()

    this.ctx.fillStyle = "#000000"
    this.ctx.fillRect(screenX - 5, screenY - 20, 3, 3)
    this.ctx.fillRect(screenX + 2, screenY - 20, 3, 3)

    this.ctx.fillStyle = "#FFFFFF"
    this.ctx.fillRect(screenX - 4, screenY - 21, 1, 1)
    this.ctx.fillRect(screenX + 3, screenY - 21, 1, 1)

    this.ctx.strokeStyle = "#D4566E"
    this.ctx.lineWidth = 1.5
    this.ctx.beginPath()
    this.ctx.arc(screenX, screenY - 15, 3, 0, Math.PI)
    this.ctx.stroke()

    this.ctx.fillStyle = "#F5B89E"
    if (player.direction === "right") {
      this.ctx.fillRect(screenX + 12, screenY - 6, 8, 5)
      this.ctx.fillRect(screenX - 20, screenY - 2, 8, 5)
    } else if (player.direction === "left") {
      this.ctx.fillRect(screenX - 20, screenY - 6, 8, 5)
      this.ctx.fillRect(screenX + 12, screenY - 2, 8, 5)
    } else {
      this.ctx.fillRect(screenX - 16, screenY - 4, 6, 8)
      this.ctx.fillRect(screenX + 10, screenY - 4, 6, 8)
    }

    if (player.health < 30) {
      this.ctx.strokeStyle = `rgba(230, 57, 70, ${0.5 + Math.sin(Date.now() * 0.01) * 0.3})`
      this.ctx.lineWidth = 3
      this.ctx.beginPath()
      this.ctx.arc(screenX, screenY - 18, 14, 0, Math.PI * 2)
      this.ctx.stroke()
    }
  }

  private drawAnimal(animal: any, cameraX: number, cameraY: number) {
    const screenX = animal.x - cameraX
    const screenY = animal.y - cameraY
    const config = ANIMAL_TYPES[animal.type as keyof typeof ANIMAL_TYPES]

    this.ctx.fillStyle = "rgba(0, 0, 0, 0.15)"
    this.ctx.beginPath()
    this.ctx.ellipse(screenX, screenY + 12, animal.size * 0.5, animal.size * 0.15, 0, 0, Math.PI * 2)
    this.ctx.fill()

    const bodyGradient = this.ctx.createLinearGradient(
      screenX - animal.size / 2,
      screenY,
      screenX + animal.size / 2,
      screenY,
    )
    bodyGradient.addColorStop(0, config.borderColor)
    bodyGradient.addColorStop(0.5, config.color)
    bodyGradient.addColorStop(1, config.borderColor)

    this.ctx.fillStyle = bodyGradient
    this.ctx.beginPath()
    this.ctx.ellipse(screenX, screenY, animal.size * 0.5, animal.size * 0.4, 0, 0, Math.PI * 2)
    this.ctx.fill()

    this.ctx.fillStyle = "#000000"
    this.ctx.fillRect(screenX - animal.size * 0.15, screenY - animal.size * 0.1, 3, 3)
    this.ctx.fillRect(screenX + animal.size * 0.15, screenY - animal.size * 0.1, 3, 3)

    this.ctx.fillStyle = "#FFFFFF"
    this.ctx.fillRect(screenX - animal.size * 0.14, screenY - animal.size * 0.12, 1, 1)
    this.ctx.fillRect(screenX + animal.size * 0.16, screenY - animal.size * 0.12, 1, 1)

    if (animal.health < animal.maxHealth) {
      const barWidth = animal.size
      const barHeight = 3

      this.ctx.fillStyle = "rgba(0, 0, 0, 0.4)"
      this.ctx.fillRect(screenX - barWidth / 2, screenY - animal.size * 0.6, barWidth, barHeight)

      const healthPercent = animal.health / animal.maxHealth
      this.ctx.fillStyle = healthPercent > 0.5 ? COLORS.HEALTH_RED : COLORS.HUNGER_ORANGE
      this.ctx.fillRect(screenX - barWidth / 2, screenY - animal.size * 0.6, barWidth * healthPercent, barHeight)
    }

    if (!config.friendly) {
      this.ctx.fillStyle = "rgba(230, 57, 70, 0.3)"
      this.ctx.beginPath()
      this.ctx.arc(screenX, screenY, animal.size * 0.6, 0, Math.PI * 2)
      this.ctx.fill()
    }
  }

  private drawItem(item: any, cameraX: number, cameraY: number) {
    const screenX = item.x - cameraX
    const screenY = item.y - cameraY

    this.ctx.shadowColor = item.type === "food" ? "rgba(255, 107, 107, 0.4)" : "rgba(79, 205, 196, 0.4)"
    this.ctx.shadowBlur = 8

    if (item.type === "food") {
      this.ctx.fillStyle = "#E63946"
      this.ctx.beginPath()
      this.ctx.arc(screenX, screenY, 8, 0, Math.PI * 2)
      this.ctx.fill()

      this.ctx.strokeStyle = "#B71C1C"
      this.ctx.lineWidth = 1.5
      this.ctx.stroke()

      this.ctx.fillStyle = "#2D5016"
      this.ctx.fillRect(screenX + 4, screenY - 10, 3, 6)

      this.ctx.fillStyle = "rgba(255, 255, 255, 0.4)"
      this.ctx.beginPath()
      this.ctx.arc(screenX - 3, screenY - 3, 2, 0, Math.PI * 2)
      this.ctx.fill()
    } else {
      this.ctx.fillStyle = "#4ECDC4"
      this.ctx.beginPath()
      this.ctx.arc(screenX, screenY, 8, 0, Math.PI * 2)
      this.ctx.fill()

      this.ctx.strokeStyle = "#2A8F7F"
      this.ctx.lineWidth = 1.5
      this.ctx.stroke()

      this.ctx.fillStyle = "rgba(255, 255, 255, 0.5)"
      this.ctx.beginPath()
      this.ctx.arc(screenX - 3, screenY - 3, 2, 0, Math.PI * 2)
      this.ctx.fill()
    }

    this.ctx.shadowColor = "transparent"
    this.ctx.shadowBlur = 0
  }

  private drawParticle(p: Particle, cameraX: number, cameraY: number) {
    const screenX = p.x - cameraX
    const screenY = p.y - cameraY

    this.ctx.fillStyle = `rgba(${p.r}, ${p.g}, ${p.b}, ${p.life / p.maxLife})`
    this.ctx.fillRect(screenX, screenY, 4, 4)
  }

  private drawHUD(state: GameState) {
    const padding = 20
    const barWidth = 250
    const barHeight = 20

    const cycleDuration = GAME_CONFIG.DAY_LENGTH + GAME_CONFIG.NIGHT_LENGTH
    const cycleTime = state.gameTime % cycleDuration
    const hour = Math.floor((cycleTime / cycleDuration) * 24)
    const timeStr = `${hour.toString().padStart(2, "0")}:00 ${state.isNight ? "🌙 Night" : "☀️ Day"}`

    this.ctx.fillStyle = COLORS.HUD_BG
    this.ctx.fillRect(padding - 5, padding - 5, barWidth + 180, 140)
    this.ctx.strokeStyle = COLORS.HUD_BORDER
    this.ctx.lineWidth = 2
    this.ctx.strokeRect(padding - 5, padding - 5, barWidth + 180, 140)

    this.ctx.fillStyle = COLORS.TEXT
    this.ctx.font = "bold 16px Arial"
    this.ctx.fillText(timeStr, padding + 10, padding + 25)

    const statsY = padding + 50
    const statSpacing = 25

    this.drawStatBar(padding + 10, statsY, "❤ Health", state.player.health, 100, COLORS.HEALTH_RED)

    this.drawStatBar(padding + 10, statsY + statSpacing, "🍖 Hunger", state.player.hunger, 100, COLORS.HUNGER_ORANGE)

    this.drawStatBar(padding + 10, statsY + statSpacing * 2, "💧 Thirst", state.player.thirst, 100, COLORS.THIRST_BLUE)

    this.ctx.fillStyle = COLORS.TEXT
    this.ctx.font = "bold 18px Arial"
    this.ctx.fillText(`Score: ${state.score}`, this.canvas.width - 200, padding + 30)

    this.ctx.font = "11px Arial"
    this.ctx.fillStyle = "rgba(245, 245, 245, 0.8)"
    this.ctx.fillText("WASD: Move | Click: Attack | P: Pause", padding, this.canvas.height - 10)
  }

  private drawStatBar(x: number, y: number, label: string, current: number, max: number, color: string) {
    const barWidth = 200
    const barHeight = 12

    this.ctx.fillStyle = COLORS.TEXT
    this.ctx.font = "12px Arial"
    this.ctx.fillText(label, x, y)

    this.ctx.fillStyle = "rgba(0, 0, 0, 0.5)"
    this.ctx.fillRect(x, y + 5, barWidth, barHeight)

    this.ctx.fillStyle = color
    this.ctx.fillRect(x, y + 5, (current / max) * barWidth, barHeight)

    this.ctx.strokeStyle = "rgba(255, 255, 255, 0.3)"
    this.ctx.lineWidth = 1
    this.ctx.strokeRect(x, y + 5, barWidth, barHeight)

    this.ctx.fillStyle = COLORS.TEXT
    this.ctx.font = "9px Arial"
    this.ctx.fillText(`${Math.round(current)}/${max}`, x + barWidth + 10, y + 14)
  }

  private drawVignette() {
    const gradient = this.ctx.createRadialGradient(
      this.canvas.width / 2,
      this.canvas.height / 2,
      Math.min(this.canvas.width, this.canvas.height) * 0.5,
      this.canvas.width / 2,
      this.canvas.height / 2,
      Math.max(this.canvas.width, this.canvas.height),
    )

    gradient.addColorStop(0, "rgba(0, 0, 0, 0)")
    gradient.addColorStop(1, "rgba(0, 0, 0, 0.4)")

    this.ctx.fillStyle = gradient
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)
  }
}

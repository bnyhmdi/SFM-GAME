import { GAME_CONFIG, ANIMAL_TYPES } from "./game-constants"
import type { GameState, Player, Animal, Item } from "./game-types"

export function initializeGame(): GameState {
  return {
    player: {
      x: 100,
      y: 100,
      size: GAME_CONFIG.PLAYER_SIZE,
      health: GAME_CONFIG.PLAYER_INITIAL_HEALTH,
      hunger: GAME_CONFIG.PLAYER_INITIAL_HUNGER,
      thirst: GAME_CONFIG.PLAYER_INITIAL_THIRST,
      direction: "down",
      lastAttackTime: 0,
    },
    animals: [],
    items: generateInitialItems(),
    gameTime: 0,
    gameOverReason: null,
    score: 0,
    isNight: false,
    brightness: 1,
  }
}

function generateInitialItems(): Item[] {
  const items: Item[] = []
  for (let i = 0; i < 8; i++) {
    items.push({
      id: `item-${i}`,
      type: Math.random() > 0.5 ? "food" : "water",
      x: Math.random() * GAME_CONFIG.MAP_WIDTH,
      y: Math.random() * GAME_CONFIG.MAP_HEIGHT,
      size: 16,
    })
  }
  return items
}

export function updateGame(state: GameState, deltaTime: number, keys: Record<string, boolean>): GameState {
  const newState = { ...state }

  // Update game time and day/night cycle
  newState.gameTime += deltaTime
  const cycleTime = newState.gameTime % (GAME_CONFIG.DAY_LENGTH + GAME_CONFIG.NIGHT_LENGTH)
  newState.isNight = cycleTime > GAME_CONFIG.DAY_LENGTH
  newState.brightness = newState.isNight ? 0.5 : 1

  // Update player movement
  updatePlayerMovement(newState.player, keys, deltaTime)

  // Update player stats
  updatePlayerStats(newState.player, deltaTime)

  // Spawn animals
  if (newState.animals.length < GAME_CONFIG.ANIMAL_MAX_COUNT && Math.random() < GAME_CONFIG.ANIMAL_SPAWN_RATE) {
    spawnAnimal(newState)
  }

  // Update animals
  newState.animals = newState.animals
    .map((animal) => updateAnimal(animal, newState.player, deltaTime))
    .filter((animal) => animal.health > 0)

  // Check collisions with items
  newState.items = newState.items.filter((item) => {
    const dist = Math.hypot(item.x - newState.player.x, item.y - newState.player.y)
    if (dist < newState.player.size) {
      if (item.type === "food") {
        newState.player.hunger = Math.min(100, newState.player.hunger + GAME_CONFIG.FOOD_RESTORE)
      } else {
        newState.player.thirst = Math.min(100, newState.player.thirst + GAME_CONFIG.WATER_RESTORE)
      }
      newState.score += item.type === "food" ? 10 : 15
      return false
    }
    return true
  })

  // Check collisions with water
  if (isInWater(newState.player.x, newState.player.y)) {
    newState.player.thirst = Math.min(100, newState.player.thirst + 0.5)
  }

  // Check animal collisions with player (damage)
  newState.animals.forEach((animal) => {
    const dist = Math.hypot(animal.x - newState.player.x, animal.y - newState.player.y)
    if (dist < newState.player.size + animal.size && !ANIMAL_TYPES[animal.type].friendly) {
      newState.player.health -= 0.1 * deltaTime
    }
  })

  // Check death conditions
  if (newState.player.health <= 0) {
    newState.gameOverReason = "You died"
  } else if (newState.player.hunger <= 0) {
    newState.gameOverReason = "You starved to death"
  } else if (newState.player.thirst <= 0) {
    newState.gameOverReason = "You died of thirst"
  }

  return newState
}

function updatePlayerMovement(player: Player, keys: Record<string, boolean>, deltaTime: number) {
  let newX = player.x
  let newY = player.y
  let moved = false

  if (keys["w"] || keys["W"]) {
    newY -= GAME_CONFIG.PLAYER_SPEED
    player.direction = "up"
    moved = true
  }
  if (keys["s"] || keys["S"]) {
    newY += GAME_CONFIG.PLAYER_SPEED
    player.direction = "down"
    moved = true
  }
  if (keys["a"] || keys["A"]) {
    newX -= GAME_CONFIG.PLAYER_SPEED
    player.direction = "left"
    moved = true
  }
  if (keys["d"] || keys["D"]) {
    newX += GAME_CONFIG.PLAYER_SPEED
    player.direction = "right"
    moved = true
  }

  // Boundary check
  newX = Math.max(player.size / 2, Math.min(GAME_CONFIG.MAP_WIDTH - player.size / 2, newX))
  newY = Math.max(player.size / 2, Math.min(GAME_CONFIG.MAP_HEIGHT - player.size / 2, newY))

  player.x = newX
  player.y = newY
}

function updatePlayerStats(player: Player, deltaTime: number) {
  const deltaSeconds = deltaTime / 1000

  player.hunger = Math.max(0, player.hunger - GAME_CONFIG.HUNGER_DRAIN_RATE * deltaSeconds)
  player.thirst = Math.max(0, player.thirst - GAME_CONFIG.THIRST_DRAIN_RATE * deltaSeconds)

  // Damage when hungry/thirsty
  if (player.hunger < GAME_CONFIG.DAMAGE_THRESHOLD_HUNGER) {
    player.health -= GAME_CONFIG.DAMAGE_PER_TICK * deltaSeconds
  }
  if (player.thirst < GAME_CONFIG.DAMAGE_THRESHOLD_THIRST) {
    player.health -= GAME_CONFIG.DAMAGE_PER_TICK * deltaSeconds
  }

  player.health = Math.max(0, Math.min(100, player.health))
}

function updateAnimal(animal: Animal, player: Player, deltaTime: number): Animal {
  const config = ANIMAL_TYPES[animal.type]
  const dist = Math.hypot(animal.x - player.x, animal.y - player.y)

  // AI behavior
  if (dist < 250) {
    // Chase or flee based on type
    const dx = player.x - animal.x
    const dy = player.y - animal.y
    const len = Math.hypot(dx, dy)

    if (config.friendly) {
      // Flee
      animal.vx = (-dx / len) * config.speed
      animal.vy = (-dy / len) * config.speed
      animal.direction = animal.vx > 0 ? "right" : "left"
    } else {
      // Chase
      animal.vx = (dx / len) * config.speed
      animal.vy = (dy / len) * config.speed
      animal.direction = animal.vx > 0 ? "right" : "left"
    }
  } else {
    // Wander
    animal.wanderTimer--
    if (animal.wanderTimer <= 0) {
      animal.vx = (Math.random() - 0.5) * config.speed
      animal.vy = (Math.random() - 0.5) * config.speed
      animal.wanderTimer = Math.random() * 3000 + 1000
    }
    if (Math.abs(animal.vx) > Math.abs(animal.vy)) {
      animal.direction = animal.vx > 0 ? "right" : "left"
    }
  }

  // Update position
  animal.x += animal.vx
  animal.y += animal.vy

  // Boundary
  animal.x = Math.max(animal.size / 2, Math.min(GAME_CONFIG.MAP_WIDTH - animal.size / 2, animal.x))
  animal.y = Math.max(animal.size / 2, Math.min(GAME_CONFIG.MAP_HEIGHT - animal.size / 2, animal.y))

  return animal
}

function spawnAnimal(state: GameState) {
  const types = Object.keys(ANIMAL_TYPES) as Array<keyof typeof ANIMAL_TYPES>
  const type = types[Math.floor(Math.random() * types.length)]
  const config = ANIMAL_TYPES[type]

  const x = Math.random() * GAME_CONFIG.MAP_WIDTH
  const y = Math.random() * GAME_CONFIG.MAP_HEIGHT

  state.animals.push({
    id: `animal-${Date.now()}-${Math.random()}`,
    type,
    size: config.size,
    health: config.health,
    maxHealth: config.health,
    x,
    y,
    vx: 0,
    vy: 0,
    wanderTimer: 0,
    direction: "down",
  })
}

export function attackAnimal(state: GameState, mouseX: number, mouseY: number, cameraX: number, cameraY: number) {
  const worldX = mouseX + cameraX
  const worldY = mouseY + cameraY

  state.animals = state.animals
    .map((animal) => {
      const dist = Math.hypot(animal.x - state.player.x, animal.y - state.player.y)
      const clickDist = Math.hypot(animal.x - worldX, animal.y - worldY)

      if (dist < GAME_CONFIG.ATTACK_RANGE && clickDist < 50) {
        animal.health -= GAME_CONFIG.ATTACK_DAMAGE
        if (animal.health <= 0) {
          state.player.hunger = Math.min(100, state.player.hunger + ANIMAL_TYPES[animal.type].meat)
          state.score += ANIMAL_TYPES[animal.type].meat * 5
        }
      }
      return animal
    })
    .filter((animal) => animal.health > 0)

  state.player.lastAttackTime = Date.now()
}

function isInWater(x: number, y: number): boolean {
  const waterZones = [
    { x: 400, y: 300, radius: 100 },
    { x: 1200, y: 800, radius: 120 },
    { x: 600, y: 1200, radius: 90 },
    { x: 1600, y: 400, radius: 110 },
  ]

  return waterZones.some((zone) => Math.hypot(x - zone.x, y - zone.y) < zone.radius)
}

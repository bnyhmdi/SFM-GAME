export interface Position {
  x: number
  y: number
}

export interface Player extends Position {
  size: number
  health: number
  hunger: number
  thirst: number
  direction: "up" | "down" | "left" | "right"
  lastAttackTime: number
}

export interface Animal extends Position {
  id: string
  type: keyof typeof import("./game-constants").ANIMAL_TYPES
  size: number
  health: number
  maxHealth: number
  vx: number
  vy: number
  targetX?: number
  targetY?: number
  wanderTimer: number
  direction: "up" | "down" | "left" | "right"
}

export interface Item extends Position {
  id: string
  type: "food" | "water"
  size: number
}

export interface Particle extends Position {
  vx: number
  vy: number
  life: number
  maxLife: number
  r: number
  g: number
  b: number
}

export interface GameState {
  player: Player
  animals: Animal[]
  items: Item[]
  gameTime: number
  gameOverReason: string | null
  score: number
  isNight: boolean
  brightness: number
}

export const GAME_CONFIG = {
  // Canvas
  CANVAS_WIDTH: 1200,
  CANVAS_HEIGHT: 700,

  // Player
  PLAYER_SPEED: 2.5,
  PLAYER_SIZE: 32,
  PLAYER_INITIAL_HEALTH: 100,
  PLAYER_INITIAL_HUNGER: 100,
  PLAYER_INITIAL_THIRST: 100,

  // Damage rates (per second) - MUCH MORE FRIENDLY
  HUNGER_DRAIN_RATE: 0.8,
  THIRST_DRAIN_RATE: 1,
  DAMAGE_THRESHOLD_HUNGER: 10,
  DAMAGE_THRESHOLD_THIRST: 10,
  DAMAGE_PER_TICK: 1.5,

  // Healing & Recovery
  WATER_RESTORE: 60,
  FOOD_RESTORE: 50,

  // Combat
  ATTACK_RANGE: 80,
  ATTACK_DAMAGE: 15,
  ATTACK_COOLDOWN: 600,

  // Animals
  ANIMAL_SPAWN_RATE: 0.0015,
  ANIMAL_MAX_COUNT: 10,

  // Day/Night cycle (in milliseconds)
  DAY_LENGTH: 80000,
  NIGHT_LENGTH: 80000,

  // Map
  MAP_WIDTH: 2400,
  MAP_HEIGHT: 1800,
}

export const ANIMAL_TYPES = {
  DEER: {
    name: "Deer",
    speed: 1.2,
    size: 28,
    health: 35,
    friendly: true,
    meat: 40,
    color: "#C8956F",
    borderColor: "#7A5F3F",
  },
  RABBIT: {
    name: "Rabbit",
    speed: 1.8,
    size: 20,
    health: 15,
    friendly: true,
    meat: 20,
    color: "#9B7E6D",
    borderColor: "#5C4B42",
  },
  WOLF: {
    name: "Wolf",
    speed: 2,
    size: 36,
    health: 45,
    friendly: false,
    meat: 60,
    color: "#5A5A5A",
    borderColor: "#3A3A3A",
  },
  BEAR: {
    name: "Bear",
    speed: 1.5,
    size: 44,
    health: 80,
    friendly: false,
    meat: 80,
    color: "#6B4423",
    borderColor: "#3D2817",
  },
}

export const COLORS = {
  // Beautiful gradient-friendly colors
  BG_DAY: "#B8D9E8",
  BG_DAWN: "#D4A5A5",
  BG_DUSK: "#A78BA5",
  BG_NIGHT: "#1F2B3D",

  // Terrain colors - rich and non-dizzy
  GRASS_LIGHT: "#6FBE47",
  GRASS_MEDIUM: "#5BA840",
  GRASS_DARK: "#4A8B35",

  WATER_LIGHT: "#5FA8D3",
  WATER_MEDIUM: "#3B8FBF",
  WATER_DARK: "#2A5F8F",

  TREE_LIGHT: "#3D5F2F",
  TREE_MEDIUM: "#2D4620",
  TREE_DARK: "#1A2815",

  SAND: "#E8D4A8",
  SAND_DARK: "#C4A878",

  STONE: "#8A8A8A",
  STONE_DARK: "#6A6A6A",

  // UI Colors
  TEXT: "#F5F5F5",
  TEXT_DARK: "#2B2B2B",
  TEXT_SHADOW: "#000000",

  HEALTH_RED: "#E63946",
  HUNGER_ORANGE: "#F77F00",
  THIRST_BLUE: "#4ECDC4",

  HUD_BG: "rgba(0, 0, 0, 0.6)",
  HUD_BORDER: "#D4AF37",
}

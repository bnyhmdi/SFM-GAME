"use client"

import { useState, useEffect, useRef } from "react"
import { GameMenu } from "@/components/game-menu"
import { GamePause } from "@/components/game-pause"
import { GameOver } from "@/components/game-over"
import { initializeGame, updateGame, attackAnimal } from "@/lib/game-engine"
import { GameRenderer } from "@/lib/renderer"
import { audioManager } from "@/lib/audio-manager"
import { GAME_CONFIG } from "@/lib/game-constants"
import type { GameState } from "@/lib/game-types"

type GameScreen = "menu" | "game" | "pause" | "gameover"

export default function Home() {
  const [gameScreen, setGameScreen] = useState<GameScreen>("menu")
  const [gameState, setGameState] = useState<GameState | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rendererRef = useRef<GameRenderer | null>(null)
  const keysRef = useRef<Record<string, boolean>>({})
  const animationFrameRef = useRef<number>(null)
  const lastTimeRef = useRef<number>(Date.now())

  useEffect(() => {
    if (canvasRef.current && gameScreen === "game") {
      rendererRef.current = new GameRenderer(canvasRef.current)
    }
  }, [gameScreen])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = true

      if (e.key.toLowerCase() === "p") {
        setGameScreen((prev) => (prev === "game" ? "pause" : prev === "pause" ? "game" : prev))
      }
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false
    }

    window.addEventListener("keydown", handleKeyDown)
    window.addEventListener("keyup", handleKeyUp)

    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener("keyup", handleKeyUp)
    }
  }, [])

  useEffect(() => {
    if (gameScreen !== "game") return

    const handleMouseClick = (e: MouseEvent) => {
      if (!gameState || !canvasRef.current) return

      const rect = canvasRef.current.getBoundingClientRect()
      const mouseX = e.clientX - rect.left
      const mouseY = e.clientY - rect.top
      const cameraX = Math.max(
        0,
        Math.min(gameState.player.x - GAME_CONFIG.CANVAS_WIDTH / 2, GAME_CONFIG.MAP_WIDTH - GAME_CONFIG.CANVAS_WIDTH),
      )
      const cameraY = Math.max(
        0,
        Math.min(
          gameState.player.y - GAME_CONFIG.CANVAS_HEIGHT / 2,
          GAME_CONFIG.MAP_HEIGHT - GAME_CONFIG.CANVAS_HEIGHT,
        ),
      )

      const newState = JSON.parse(JSON.stringify(gameState))
      attackAnimal(newState, mouseX, mouseY, cameraX, cameraY)
      audioManager.play("attack")
      setGameState(newState)
    }

    window.addEventListener("click", handleMouseClick)
    return () => window.removeEventListener("click", handleMouseClick)
  }, [gameState, gameScreen])

  useEffect(() => {
    if (gameScreen !== "game" || !gameState) return

    const gameLoop = () => {
      const now = Date.now()
      const deltaTime = (now - lastTimeRef.current) * 0.6 
      lastTimeRef.current = now

      const newState = updateGame(gameState, deltaTime, keysRef.current)

      if (newState.gameOverReason) {
        setGameScreen("gameover")
        audioManager.play("die")
      }

      setGameState(newState)

      if (canvasRef.current && rendererRef.current) {
        const cameraX = Math.max(
          0,
          Math.min(newState.player.x - GAME_CONFIG.CANVAS_WIDTH / 2, GAME_CONFIG.MAP_WIDTH - GAME_CONFIG.CANVAS_WIDTH),
        )
        const cameraY = Math.max(
          0,
          Math.min(
            newState.player.y - GAME_CONFIG.CANVAS_HEIGHT / 2,
            GAME_CONFIG.MAP_HEIGHT - GAME_CONFIG.CANVAS_HEIGHT,
          ),
        )
        rendererRef.current.render(newState, cameraX, cameraY)
      }

      animationFrameRef.current = requestAnimationFrame(gameLoop)
    }

    animationFrameRef.current = requestAnimationFrame(gameLoop)

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [gameState, gameScreen])

  const handleStartGame = () => {
    const newState = initializeGame()
    setGameState(newState)
    setGameScreen("game")
    keysRef.current = {}
    lastTimeRef.current = Date.now()
  }

  const handleResumeGame = () => {
    setGameScreen("game")
    lastTimeRef.current = Date.now()
  }

  const handleQuitToMenu = () => {
    setGameScreen("menu")
    setGameState(null)
    keysRef.current = {}
  }

  const handleRestartGame = () => {
    handleStartGame()
  }

  return (
    <main className="w-full h-screen bg-gray-900 flex items-center justify-center overflow-hidden">
      {gameScreen === "menu" && <GameMenu onStart={handleStartGame} />}

      {gameScreen === "game" && (
        <canvas
          ref={canvasRef}
          width={GAME_CONFIG.CANVAS_WIDTH}
          height={GAME_CONFIG.CANVAS_HEIGHT}
          className="border-4 border-yellow-400 shadow-2xl"
        />
      )}

      {gameScreen === "pause" && <GamePause onResume={handleResumeGame} onQuit={handleQuitToMenu} />}

      {gameScreen === "gameover" && gameState && (
        <GameOver
          reason={gameState.gameOverReason || "Unknown"}
          score={gameState.score}
          onRestart={handleRestartGame}
          onQuit={handleQuitToMenu}
        />
      )}
    </main>
  )
}

"use client"

interface GameOverProps {
  reason: string
  score: number
  onRestart: () => void
  onQuit: () => void
}

export function GameOver({ reason, score, onRestart, onQuit }: GameOverProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center">
      <div className="bg-white rounded-lg p-12 text-center">
        <h1 className="text-5xl font-bold text-red-600 mb-4">PERMAINAN BERAKHIR</h1>
        <p className="text-2xl text-gray-700 mb-8">{reason}</p>

        <div className="bg-gray-100 rounded p-6 mb-8">
          <p className="text-4xl font-bold text-blue-600">Skor: {score}</p>
        </div>

        <div className="space-y-4">
          <button
            onClick={onRestart}
            className="w-full px-8 py-3 bg-green-500 hover:bg-green-600 text-white text-lg font-bold rounded transition-all"
          >
            Mainkan Lagi
          </button>
          <button
            onClick={onQuit}
            className="w-full px-8 py-3 bg-gray-500 hover:bg-gray-600 text-white text-lg font-bold rounded transition-all"
          >
            Kembali ke Menu
          </button>
        </div>
      </div>
    </div>
  )
}

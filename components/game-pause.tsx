"use client"

interface GamePauseProps {
  onResume: () => void
  onQuit: () => void
}

export function GamePause({ onResume, onQuit }: GamePauseProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center">
      <div className="bg-white rounded-lg p-12 text-center">
        <h1 className="text-5xl font-bold text-gray-800 mb-8">DIJEDA</h1>

        <div className="space-y-4 mb-8">
          <button
            onClick={onResume}
            className="w-full px-8 py-3 bg-blue-500 hover:bg-blue-600 text-white text-lg font-bold rounded transition-all"
          >
            Melanjutkan Permainan
          </button>
          <button
            onClick={onQuit}
            className="w-full px-8 py-3 bg-red-500 hover:bg-red-600 text-white text-lg font-bold rounded transition-all"
          >
            Keluar ke Menu
          </button>
        </div>

        <p className="text-gray-600"></p>
      </div>
    </div>
  )
}

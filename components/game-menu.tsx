"use client"

interface GameMenuProps {
  onStart: () => void
}

export function GameMenu({ onStart }: GameMenuProps) {
  return (
    <div className="fixed inset-0 bg-gradient-to-b from-blue-400 to-green-400 flex items-center justify-center">
      <div className="text-center">
        {}
        <div className="mb-8 pixel-art">
          <h1 className="text-6xl font-bold text-white drop-shadow-lg mb-2">SFM GAME</h1>
          <h2 className="text-2xl text-yellow-200">Survival For Main</h2>
        </div>

        {}
        <div className="bg-white bg-opacity-90 rounded-lg p-8 mb-8 max-w-xl">
          <h3 className="text-2xl font-bold text-gray-800 mb-4">Cara Bermain</h3>
          <div className="text-left space-y-3 text-gray-700">
            <p>
              <span className="font-bold">Sasaran:</span> Bertahan hidup dengan mengelola kesehatan, rasa lapar, dan haus Anda!
            </p>
            <p>
              <span className="font-bold">WASD:</span> Pindahkan karakter Anda di sekitar peta
            </p>
            <p>
              <span className="font-bold">Klik Kiri:</span> Serang hewan di dekat Anda
            </p>
            <p>
              <span className="font-bold">E:</span> Ambil makanan dan air
            </p>
            <p>
              <span className="font-bold">P:</span> Jeda permainan
            </p>
            <hr className="my-3" />
            <p>
              <span className="font-bold">Berburu:</span> Hewan yang ramah memberi daging, hewan yang bermusuhan berbahaya!
            </p>
            <p>
              <span className="font-bold">Air:</span> Temukan kolam untuk minum
            </p>
            <p>
              <span className="font-bold">Bertahan Hidup:</span> Siklus siang dan malam - perhatikan statistik Anda!
            </p>
          </div>
        </div>

        {}
        <button
          onClick={onStart}
          className="px-12 py-4 bg-green-500 hover:bg-green-600 text-white text-2xl font-bold rounded-lg transition-all hover:scale-105 active:scale-95 shadow-lg"
        >
          Mulai Permainan.
        </button>

        {}
        <p className="text-white text-sm mt-8 opacity-80">Created by BnyHamdi</p>
      </div>
    </div>
  )
}

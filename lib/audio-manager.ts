class AudioManager {
  private audioContext: AudioContext | null = null
  private audioEnabled = true

  private ensureAudioContext() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    }
  }

  play(soundType: "pickup" | "attack" | "die" | "ambient") {
    if (!this.audioEnabled) return

    try {
      this.ensureAudioContext()
      const ctx = this.audioContext!
      const now = ctx.currentTime

      switch (soundType) {
        case "pickup":
          this.playPickupSound(ctx, now)
          break
        case "attack":
          this.playAttackSound(ctx, now)
          break
        case "die":
          this.playDieSound(ctx, now)
          break
        case "ambient":
          this.playAmbientSound(ctx, now)
          break
      }
    } catch (e) {
      console.error("Audio playback error:", e)
    }
  }

  private playPickupSound(ctx: AudioContext, now: number) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.frequency.setValueAtTime(800, now)
    osc.frequency.setValueAtTime(1200, now + 0.1)

    gain.gain.setValueAtTime(0.3, now)
    gain.gain.setValueAtTime(0, now + 0.1)

    osc.start(now)
    osc.stop(now + 0.1)
  }

  private playAttackSound(ctx: AudioContext, now: number) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.frequency.setValueAtTime(400, now)
    osc.frequency.setValueAtTime(200, now + 0.15)

    gain.gain.setValueAtTime(0.4, now)
    gain.gain.setValueAtTime(0, now + 0.15)

    osc.start(now)
    osc.stop(now + 0.15)
  }

  private playDieSound(ctx: AudioContext, now: number) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.frequency.setValueAtTime(300, now)
    osc.frequency.setValueAtTime(100, now + 0.5)

    gain.gain.setValueAtTime(0.5, now)
    gain.gain.setValueAtTime(0, now + 0.5)

    osc.start(now)
    osc.stop(now + 0.5)
  }

  private playAmbientSound(ctx: AudioContext, now: number) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.frequency.setValueAtTime(200, now)
    gain.gain.setValueAtTime(0.1, now)
    gain.gain.setValueAtTime(0, now + 1)

    osc.start(now)
    osc.stop(now + 1)
  }
}

export const audioManager = new AudioManager()

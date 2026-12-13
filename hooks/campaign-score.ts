const eighth = 0.43
const barDuration = 8 * eighth

type Bar = [pad: number[], harp: number[]]

const bars: Bar[] = [
  [[38, 57, 66], [50, 57, 66, 0, 69, 71, 0, 69]],
  [[35, 54, 62], [47, 54, 66, 0, 0, 62, 64, 0]],
  [[31, 50, 59], [43, 50, 62, 0, 67, 0, 66, 62]],
  [[33, 52, 61], [45, 52, 64, 0, 0, 0, 0, 0]],

  [[42, 57, 62], [54, 57, 66, 0, 69, 71, 0, 74]],
  [[31, 50, 59], [43, 50, 71, 0, 69, 0, 67, 0]],
  [[40, 55, 62], [52, 59, 0, 66, 67, 0, 64, 62]],
  [[33, 52, 62], [45, 52, 64, 0, 0, 0, 0, 69]],

  [[35, 54, 62], [47, 54, 74, 0, 73, 0, 71, 69]],
  [[42, 57, 61], [54, 61, 66, 0, 0, 69, 0, 0]],
  [[31, 50, 59], [43, 50, 67, 69, 71, 0, 74, 0]],
  [[38, 57, 66], [50, 57, 69, 0, 0, 0, 0, 0]],

  [[40, 55, 59], [52, 59, 67, 0, 71, 69, 0, 67]],
  [[35, 54, 62], [47, 54, 66, 0, 62, 0, 0, 66]],
  [[31, 50, 59], [43, 50, 67, 0, 66, 64, 62, 0]],
  [[33, 52, 61], [45, 52, 64, 0, 0, 0, 0, 0]],
]

const coda: Bar[] = [
  [[31, 50, 59], [67, 0, 71, 0, 0, 74, 0, 0]],
  [[35, 54, 62], [78, 0, 0, 74, 0, 71, 0, 0]],
  [[33, 52, 62], [69, 0, 0, 76, 0, 74, 73, 0]],
  [[38, 57, 66], [74, 0, 69, 0, 62, 0, 0, 0]],
]

type Arrangement = {
  wave: "sine" | "triangle"
  attack: number
  decay: number
  harmonic: number
  motif: (bar: Bar) => number[]
}

const harbor: Arrangement = {
  wave: "sine", attack: 0.009, decay: 2.6, harmonic: 12,
  motif: ([, harp]) => harp,
}

const citadel: Arrangement = {
  wave: "triangle", attack: 0.012, decay: 1.45, harmonic: 19,
  motif: ([[bass, middle, high]]) => [bass + 12, 0, high, 0, middle, 0, high + 12, 0],
}

const windmill: Arrangement = {
  wave: "sine", attack: 0.16, decay: 2, harmonic: 0,
  motif: ([[bass, middle, high]]) => [middle, high, middle + 12, 0, high, middle, bass + 12, 0],
}

const observatory: Arrangement = {
  wave: "sine", attack: 0.035, decay: 3.8, harmonic: 24,
  motif: ([[bass, middle, high]]) => [high + 12, 0, 0, middle + 12, 0, 0, bass + 24, 0],
}

const lighthouse: Arrangement = {
  wave: "triangle", attack: 0.09, decay: 2.8, harmonic: 12,
  motif: ([[bass, middle, high]]) => [bass + 24, 0, middle + 12, middle + 12, 0, high, 0, 0],
}

const destinations = [harbor, citadel, windmill, observatory, lighthouse]
const night: Arrangement = { ...harbor, attack: 0.22, decay: 4.2, harmonic: 0 }

function scheduleStep(audio: AudioContext, output: GainNode, bar: Bar, step: number, part: Arrangement, start: number) {
  function voice(pitch: number, level: number, layer: "pad" | "string" | "overtone") {
    const tone = audio.createOscillator()
    const envelope = audio.createGain()
    const isPad = layer === "pad"
    const attack = isPad ? 1.2 : part.attack
    const end = start + (isPad ? barDuration + attack : layer === "string" ? part.decay : 0.65)
    tone.type = isPad ? "triangle" : layer === "string" ? part.wave : "sine"
    tone.frequency.value = 440 * 2 ** ((pitch - 69) / 12)
    envelope.gain.setValueAtTime(0, start)
    envelope.gain.linearRampToValueAtTime(level, start + attack)
    if (isPad) {
      envelope.gain.setValueAtTime(level, start + barDuration)
    } else {
      envelope.gain.exponentialRampToValueAtTime(0.0001, end - 0.05)
    }
    envelope.gain.linearRampToValueAtTime(0, end)
    tone.connect(envelope).connect(output)
    tone.start(start)
    tone.stop(end)
  }

  if (step === 0) bar[0].forEach(pitch => voice(pitch, 0.012, "pad"))
  const pitch = part.motif(bar)[step]
  if (!pitch) return
  const level = pitch < 62 ? 0.022 : 0.038
  voice(pitch, level, "string")
  if (part.harmonic) voice(pitch + part.harmonic, level * 0.24, "overtone")
}

export function startCampaignScore(onError: () => void, readScene = () => ({ scene: 0, completed: false })) {
  const audio = new AudioContext()
  const output = audio.createGain()
  output.connect(audio.destination)
  let progression = bars
  let bar = 0
  let step = 0
  let next = audio.currentTime + 0.05
  let timer: number | undefined
  let stopped = false

  function schedule() {
    window.clearTimeout(timer)
    if (stopped || document.hidden) return
    if (next - audio.currentTime <= 0.2) {
      const { scene, completed } = readScene()
      const desired = completed ? coda : bars
      if (step === 0 && progression !== desired) {
        progression = desired
        bar = 0
      }
      const part = completed ? night : destinations[scene] ?? harbor
      next = Math.max(next, audio.currentTime + 0.02)
      scheduleStep(audio, output, progression[bar], step, part, next)
      step = (step + 1) % 8
      if (step === 0) bar = (bar + 1) % progression.length
      next += eighth
    }
    timer = window.setTimeout(schedule, (next - audio.currentTime - 0.15) * 1000)
  }

  async function syncVisibility() {
    window.clearTimeout(timer)
    if (document.hidden) await audio.suspend()
    else {
      await audio.resume()
      schedule()
    }
  }

  function handleVisibility() {
    void syncVisibility().catch(() => {
      if (!stopped) onError()
    })
  }

  handleVisibility()
  document.addEventListener("visibilitychange", handleVisibility)

  return (fade = true) => {
    stopped = true
    window.clearTimeout(timer)
    document.removeEventListener("visibilitychange", handleVisibility)
    const close = () => void audio.close().catch(() => {})
    if (!fade || audio.state !== "running") return close()
    output.gain.setTargetAtTime(0, audio.currentTime, 0.01)
    window.setTimeout(close, 60)
  }
}

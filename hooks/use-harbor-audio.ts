"use client"

import { useCallback, useEffect, useRef, useState } from "react"

const cooldown = { step: 0.11, talk: 0.28, guitar: 1.1, door: 0.45, success: 0.85 }
type Cue = keyof typeof cooldown

function createHarbor(audio: AudioContext) {
  const master = audio.createGain()
  master.gain.value = 0.32
  master.connect(audio.destination)

  const noise = audio.createBuffer(2, 64000, 16000)
  for (let channel = 0; channel < 2; channel++) {
    const samples = noise.getChannelData(channel)
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  }

  const surf = audio.createBufferSource()
  surf.buffer = noise
  surf.loop = true
  const filter = audio.createBiquadFilter()
  filter.type = "lowpass"
  filter.frequency.value = 750
  const waves = audio.createGain()
  waves.gain.value = 0.075
  surf.connect(filter).connect(waves).connect(master)
  for (const rate of [0.125, 0.183]) {
    const swell = audio.createOscillator()
    const depth = audio.createGain()
    swell.frequency.value = rate
    depth.gain.value = 0.03
    swell.connect(depth).connect(waves.gain)
    swell.start()
  }
  surf.start()

  const bandLevel = 0.55
  const band = audio.createGain()
  band.gain.value = bandLevel
  const distance = audio.createBiquadFilter()
  distance.type = "lowpass"
  distance.frequency.value = 2300
  distance.Q.value = 0.4
  const echo = audio.createDelay(1)
  echo.delayTime.value = 0.27
  const echoTone = audio.createBiquadFilter()
  echoTone.type = "lowpass"
  echoTone.frequency.value = 1400
  const echoReturn = audio.createGain()
  echoReturn.gain.value = 0.22
  band.connect(distance)
  distance.connect(echo).connect(echoTone).connect(echoReturn).connect(echo)
  const placement = typeof audio.createStereoPanner === "function" ? audio.createStereoPanner() : null
  const bandOut: AudioNode = placement ?? master
  if (placement) {
    placement.pan.value = -0.3
    placement.connect(master)
  }
  distance.connect(bandOut)
  echoReturn.connect(bandOut)

  function tone(hz: number, endHz: number, delay: number, duration: number, level: number, type: OscillatorType = "sine", output: AudioNode = master) {
    const start = audio.currentTime + delay
    const oscillator = audio.createOscillator()
    const envelope = audio.createGain()
    oscillator.type = type
    oscillator.frequency.setValueAtTime(hz, start)
    oscillator.frequency.exponentialRampToValueAtTime(endHz, start + duration)
    envelope.gain.setValueAtTime(0, start)
    envelope.gain.linearRampToValueAtTime(level, start + 0.008)
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    oscillator.connect(envelope).connect(output)
    oscillator.start(start)
    oscillator.stop(start + duration)
  }

  function rustle(delay: number, duration: number, level: number, hz: number, q: number) {
    const start = audio.currentTime + delay
    const source = audio.createBufferSource()
    source.buffer = noise
    const color = audio.createBiquadFilter()
    color.type = "bandpass"
    color.frequency.value = hz
    color.Q.value = q
    const envelope = audio.createGain()
    envelope.gain.setValueAtTime(0, start)
    envelope.gain.linearRampToValueAtTime(level, start + Math.min(0.012, duration / 3))
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    source.connect(color).connect(envelope).connect(band)
    source.start(start, Math.random() * (noise.duration - 1), duration + 0.05)
  }

  function gaita(hz: number, delay: number, duration: number, level: number) {
    const start = audio.currentTime + delay
    const end = start + duration
    const pipe = audio.createOscillator()
    const vibrato = audio.createOscillator()
    const vibratoDepth = audio.createGain()
    const envelope = audio.createGain()
    pipe.type = "triangle"
    pipe.frequency.setValueAtTime(hz * 0.955, start)
    pipe.frequency.exponentialRampToValueAtTime(hz, start + 0.06)
    vibrato.frequency.value = 5.2 + Math.random()
    vibratoDepth.gain.setValueAtTime(0, start)
    vibratoDepth.gain.linearRampToValueAtTime(hz * 0.006, start + Math.min(0.25, duration))
    vibrato.connect(vibratoDepth).connect(pipe.frequency)
    envelope.gain.setValueAtTime(0, start)
    envelope.gain.linearRampToValueAtTime(level, start + 0.05)
    envelope.gain.setTargetAtTime(level * 0.7, start + 0.05, duration / 3)
    envelope.gain.setTargetAtTime(0.0001, end - 0.04, 0.03)
    pipe.connect(envelope).connect(band)
    pipe.start(start)
    vibrato.start(start)
    pipe.stop(end + 0.2)
    vibrato.stop(end + 0.2)
    rustle(delay, Math.min(duration, 0.18), level * 0.35, hz * 2, 6)
  }

  const beat = 60 / 94
  const phrases: Array<Array<[number, number, number]>> = [
    [[0.5, 0.5, 76], [1, 0.25, 79], [1.25, 0.75, 81], [2.5, 0.5, 79], [3, 0.5, 76], [3.5, 1, 74], [5, 0.25, 76], [5.25, 0.25, 79], [5.5, 0.5, 76], [6, 0.5, 74], [6.5, 0.5, 72], [7, 1, 69]],
    [[0.5, 0.25, 74], [0.75, 0.25, 76], [1, 1, 79], [2.5, 0.5, 81], [3, 0.25, 84], [3.25, 0.75, 81], [4.5, 0.5, 79], [5, 0.5, 76], [5.5, 0.25, 74], [5.75, 0.25, 76], [6, 1.5, 74]],
    [[1, 0.5, 72], [1.5, 0.5, 74], [2, 0.75, 76], [3, 0.5, 74], [3.5, 0.5, 72], [4, 1, 69], [5.5, 0.25, 76], [5.75, 0.25, 74], [6, 0.5, 72], [6.5, 1.25, 69]],
  ]

  function playBand() {
    const beats = 10
    const swell = (at: number) => Math.max(0.15, Math.min(1, (at + 1) / 2.5, (beats - at) / 2.5))
    const humanize = () => Math.random() * 0.018
    for (let bar = 0; bar < beats / 2; bar++) {
      const at = bar * 2
      if (bar % 2 === 0) tone(68, 44, at * beat, 0.32, 0.11 * swell(at), "sine", band)
      for (const off of [0.5, 1.5]) tone(104, 72, (at + off) * beat + humanize(), 0.2, 0.09 * swell(at + off), "sine", band)
      for (const off of bar % 2 === 0 ? [0, 0.75, 1.25] : [0, 0.75, 1, 1.75]) {
        tone(212, 158, (at + off) * beat + humanize(), 0.14, 0.06 * swell(at + off), "sine", band)
        if (off === 1.75 || off === 0.75) rustle((at + off) * beat, 0.05, 0.05 * swell(at + off), 950, 1.4)
      }
      for (let step = 0; step < 4; step++) {
        const off = step / 2
        const accent = step % 2 === 1 ? 1 : 0.55
        rustle((at + off) * beat + humanize(), step % 2 ? 0.09 : 0.05, 0.1 * accent * swell(at + off), 6200, 0.9)
      }
    }
    const melody = phrases[Math.floor(Math.random() * phrases.length)]
    for (const [at, length, midi] of melody) {
      const hz = 440 * 2 ** ((midi - 69) / 12)
      gaita(hz, (at + 1) * beat + humanize(), length * beat * 0.92, 0.055 * swell(at + 1))
    }
  }

  let quietUntil = -Infinity
  function duck(hold: number) {
    const now = audio.currentTime
    quietUntil = Math.max(quietUntil, now + hold)
    band.gain.cancelScheduledValues(now)
    band.gain.setValueAtTime(band.gain.value, now)
    band.gain.setTargetAtTime(bandLevel * 0.2, now, 0.06)
    band.gain.setTargetAtTime(bandLevel, now + hold, 0.7)
  }

  const next = { step: 0, talk: 0, guitar: 0, door: 0, success: 0 }
  function play(cue: Cue) {
    if (document.hidden || audio.state !== "running" || audio.currentTime < next[cue]) return
    next[cue] = audio.currentTime + cooldown[cue]
    if (cue !== "step") duck(cue === "talk" ? 3.5 : 2)
    switch (cue) {
      case "step":
        tone(155 + Math.random() * 25, 58, 0, 0.1, 0.16, "triangle")
        tone(620, 250, 0.012, 0.045, 0.035)
        break
      case "talk":
        tone(320, 460, 0, 0.12, 0.1, "triangle")
        tone(410, 350, 0.09, 0.14, 0.09, "triangle")
        break
      case "guitar":
        for (const [index, frequency] of [146.83, 220, 293.66, 349.23, 440].entries()) {
          const delay = index * .085
          tone(frequency, frequency, delay, 1.15, .11, "triangle")
          tone(frequency * 2, frequency * 2, delay, .32, .042)
        }
        break
      case "door":
        tone(850, 380, 0, 0.06, 0.085, "triangle")
        tone(205, 340, 0.04, 0.36, 0.11, "triangle")
        tone(130, 60, 0.31, 0.13, 0.16)
        break
      case "success":
        [392, 493.88, 587.33, 783.99].forEach((hz, i) => tone(hz, hz, i * 0.09, 0.54, 0.105))
    }
  }

  let timer: number | undefined
  function scheduleBand(wait: number) {
    timer = window.setTimeout(() => {
      if (document.hidden || audio.state === "closed") return
      if (audio.state === "running" && audio.currentTime < quietUntil + 2) return scheduleBand(5000 + Math.random() * 4000)
      if (audio.state === "running") playBand()
      scheduleBand(24000 + Math.random() * 20000)
    }, wait)
  }

  function syncVisibility() {
    window.clearTimeout(timer)
    if (document.hidden) return audio.suspend()
    scheduleBand(7000 + Math.random() * 6000)
    return audio.resume()
  }

  function dispose() {
    window.clearTimeout(timer)
    master.disconnect()
    if (audio.state !== "closed") void audio.close().catch(() => {})
  }

  return { play, syncVisibility, dispose }
}

export function useHarborAudio() {
  const [enabled, setEnabled] = useState(false)
  const harbor = useRef<ReturnType<typeof createHarbor> | null>(null)

  const dispose = useCallback(() => {
    harbor.current?.dispose()
    harbor.current = null
  }, [])

  const syncVisibility = useCallback(() => {
    const active = harbor.current
    active?.syncVisibility().catch(() => {
      if (harbor.current !== active) return
      dispose()
      setEnabled(false)
    })
  }, [dispose])

  useEffect(() => {
    document.addEventListener("visibilitychange", syncVisibility)
    return () => {
      document.removeEventListener("visibilitychange", syncVisibility)
      dispose()
    }
  }, [dispose, syncVisibility])

  const toggle = useCallback(() => {
    if (harbor.current) {
      dispose()
      setEnabled(false)
      return
    }
    const Audio = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Audio || document.hidden) return
    let audio: AudioContext | undefined
    try {
      audio = new Audio()
      harbor.current = createHarbor(audio)
      syncVisibility()
      setEnabled(true)
    } catch {
      if (harbor.current) dispose()
      else void audio?.close().catch(() => {})
    }
  }, [dispose, syncVisibility])

  const play = useCallback((cue: Cue) => harbor.current?.play(cue), [])

  return { enabled, toggle, play }
}

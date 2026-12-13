"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { startCampaignScore } from "./campaign-score"

const chimes = {
  select: [880],
  confirm: [587.33, 880, 1108.73],
  back: [739.99, 493.88],
  seal: [440, 659.25, 880, 1108.73],
  victory: [293.66, 440, 587.33, 739.99, 880, 1108.73, 1318.51, 1174.66],
}

export function useCampaignAudio(scene: number = 0, completed: boolean = false) {
  const [enabled, setEnabled] = useState(false)
  const [musicEnabled, setMusicEnabled] = useState(false)
  const context = useRef<AudioContext | null>(null)
  const stopMusic = useRef<ReturnType<typeof startCampaignScore> | null>(null)
  const score = useRef({ scene, completed })

  useEffect(() => {
    score.current = { scene, completed }
  }, [scene, completed])

  const close = useCallback(() => {
    const audio = context.current
    context.current = null
    if (audio && audio.state !== "closed") void audio.close().catch(() => {})
  }, [])

  useEffect(() => () => {
    close()
    stopMusic.current?.(false)
    stopMusic.current = null
  }, [close])

  const toggleMusic = useCallback(() => {
    function stop() {
      stopMusic.current?.()
      stopMusic.current = null
      setMusicEnabled(false)
    }

    if (stopMusic.current) return stop()
    if (typeof AudioContext === "undefined" || document.hidden) return
    try {
      stopMusic.current = startCampaignScore(stop, () => score.current)
      setMusicEnabled(true)
    } catch {
      stop()
    }
  }, [])

  const play = useCallback((cue: keyof typeof chimes) => {
    const audio = context.current
    if (!audio) return

    const ring = async () => {
      if (audio.state !== "running") await audio.resume()
      if (context.current !== audio) return

      const now = audio.currentTime
      const duration = cue === "victory" ? 0.55 : cue === "select" ? 0.12 : 0.24
      chimes[cue].forEach((frequency, index) => {
        const start = now + index * (cue === "victory" ? 0.12 : 0.06)
        const tone = audio.createOscillator()
        const gain = audio.createGain()
        tone.frequency.value = frequency
        gain.gain.setValueAtTime(0, start)
        gain.gain.linearRampToValueAtTime(0.045, start + 0.008)
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
        tone.connect(gain).connect(audio.destination)
        tone.start(start)
        tone.stop(start + duration)
      })
    }

    void ring().catch(() => {
      if (context.current !== audio) return
      close()
      setEnabled(false)
    })
  }, [close])

  const toggle = useCallback(() => {
    if (context.current) {
      close()
      setEnabled(false)
      return
    }
    if (typeof AudioContext === "undefined") return
    try {
      context.current = new AudioContext()
    } catch {
      return
    }
    setEnabled(true)
    play("confirm")
  }, [close, play])

  return { enabled, toggle, play, musicEnabled, toggleMusic }
}

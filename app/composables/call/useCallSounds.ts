/**
 * Qo‘ng‘iroq holati ovozi — ulanmoqda vs jiringlamoqda (Web Audio).
 */

let audioCtx: AudioContext | null = null
let loopTimer: ReturnType<typeof setInterval> | null = null
let activeMode: 'none' | 'connecting' | 'ringing' = 'none'
let speakerGain = 1

export function setCallSoundSpeaker(on: boolean) {
  speakerGain = on ? 1 : 0.45
}

function getCtx(): AudioContext | null {
  if (!import.meta.client) return null
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  if (!audioCtx) audioCtx = new AC()
  if (audioCtx.state === 'suspended') void audioCtx.resume()
  return audioCtx
}

function tone(
  ctx: AudioContext,
  frequency: number,
  start: number,
  duration: number,
  volume = 0.14,
  type: OscillatorType = 'sine',
) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.value = frequency
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(volume * speakerGain, start + 0.025)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(start)
  osc.stop(start + duration + 0.03)
}

function playConnectingPattern() {
  const ctx = getCtx()
  if (!ctx) return
  const t = ctx.currentTime
  tone(ctx, 392, t, 0.2, 0.1, 'sine')
  tone(ctx, 523.25, t + 0.28, 0.22, 0.11, 'sine')
}

function playRingingPattern() {
  const ctx = getCtx()
  if (!ctx) return
  const t = ctx.currentTime
  const ring = (offset: number) => {
    tone(ctx, 425, t + offset, 0.55, 0.16, 'triangle')
    tone(ctx, 480, t + offset + 0.6, 0.55, 0.16, 'triangle')
    tone(ctx, 425, t + offset + 1.2, 0.55, 0.14, 'triangle')
  }
  ring(0)
  ring(1.9)
}

export function stopCallSounds() {
  if (loopTimer) {
    clearInterval(loopTimer)
    loopTimer = null
  }
  activeMode = 'none'
}

export function startCallConnectingSound() {
  if (!import.meta.client) return
  if (activeMode === 'connecting') return
  stopCallSounds()
  activeMode = 'connecting'
  playConnectingPattern()
  loopTimer = setInterval(playConnectingPattern, 2800)
}

export function startCallRingingSound() {
  if (!import.meta.client) return
  if (activeMode === 'ringing') return
  stopCallSounds()
  activeMode = 'ringing'
  playRingingPattern()
  loopTimer = setInterval(playRingingPattern, 4200)
}

export function unlockCallSounds() {
  const ctx = getCtx()
  if (ctx) void ctx.resume()
}
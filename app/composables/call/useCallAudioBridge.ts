/** Brauzer mikrofon → server; serverdan kelgan PCM → eshitish */
const TARGET_RATE = 48000

function downsampleToInt16(input: Float32Array, inputRate: number): Int16Array {
  if (inputRate === TARGET_RATE) {
    const out = new Int16Array(input.length)
    for (let i = 0; i < input.length; i++) {
      const s = Math.max(-1, Math.min(1, input[i] || 0))
      out[i] = s < 0 ? s * 0x8000 : s * 0x7fff
    }
    return out
  }

  const ratio = inputRate / TARGET_RATE
  const outLen = Math.max(1, Math.floor(input.length / ratio))
  const out = new Int16Array(outLen)
  for (let i = 0; i < outLen; i++) {
    const idx = Math.min(input.length - 1, Math.floor(i * ratio))
    const s = Math.max(-1, Math.min(1, input[idx] || 0))
    out[i] = s < 0 ? s * 0x8000 : s * 0x7fff
  }
  return out
}

export function useCallAudioBridge() {
  let audioCtx: AudioContext | null = null
  let micStream: MediaStream | null = null
  let processor: ScriptProcessorNode | null = null
  let playbackGain: GainNode | null = null
  let nextPlayTime = 0
  let running = false

  const getSocket = () => {
    const nuxt = useNuxtApp()
    return (
      nuxt as { $socket?: () => { emit?: (ev: string, data?: unknown) => void } | null }
    ).$socket?.()
  }

  const ensureContext = () => {
    if (!import.meta.client) return null
    if (!audioCtx) {
      audioCtx = new AudioContext()
      playbackGain = audioCtx.createGain()
      playbackGain.connect(audioCtx.destination)
    }
    return audioCtx
  }

  const queuePcmPlayback = (pcm: Int16Array) => {
    const ctx = ensureContext()
    if (!ctx || !playbackGain || !pcm.length) return

    const floats = new Float32Array(pcm.length)
    for (let i = 0; i < pcm.length; i++) {
      floats[i] = pcm[i]! / 0x8000
    }

    const buffer = ctx.createBuffer(1, floats.length, TARGET_RATE)
    buffer.copyToChannel(floats, 0)

    const src = ctx.createBufferSource()
    src.buffer = buffer
    src.connect(playbackGain)

    const now = ctx.currentTime
    const start = Math.max(now, nextPlayTime)
    src.start(start)
    nextPlayTime = start + buffer.duration
  }

  const start = async (speakerOn: () => boolean) => {
    if (!import.meta.client || running) return
    running = true
    const ctx = ensureContext()
    if (!ctx) return

    try {
      await ctx.resume()
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false })
      const source = ctx.createMediaStreamSource(micStream)
      processor = ctx.createScriptProcessor(4096, 1, 1)
      processor.onaudioprocess = (ev) => {
        if (!running) return
        const sock = getSocket()
        if (!sock?.emit) return
        const input = ev.inputBuffer.getChannelData(0)
        const pcm = downsampleToInt16(input, ctx.sampleRate)
        if (!pcm.length) return
        const bytes = new Uint8Array(pcm.buffer, pcm.byteOffset, pcm.byteLength)
        let bin = ''
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]!)
        const b64 = btoa(bin)
        sock.emit('call:mic', { b64 })
      }
      source.connect(processor)
      processor.connect(ctx.destination)

      if (playbackGain) {
        playbackGain.gain.value = speakerOn() ? 1 : 0.35
      }
    } catch {
      running = false
    }
  }

  const setSpeakerGain = (on: boolean) => {
    if (playbackGain) playbackGain.gain.value = on ? 1 : 0.35
  }

  const playRemoteB64 = (b64: string) => {
    if (!running || !b64) return
    try {
      const bin = atob(b64)
      const bytes = new Uint8Array(bin.length)
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
      queuePcmPlayback(new Int16Array(bytes.buffer))
    } catch {
      /* */
    }
  }

  const stop = () => {
    running = false
    processor?.disconnect()
    processor = null
    micStream?.getTracks().forEach((t) => t.stop())
    micStream = null
    nextPlayTime = 0
    void audioCtx?.close()
    audioCtx = null
    playbackGain = null
  }

  return { start, stop, playRemoteB64, setSpeakerGain }
}
// Ambient sound synthesised with Web Audio — no audio files to download.
let ctx, master, drone

function ensure() {
  if (ctx) return ctx
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  ctx = new AC()
  master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)
  return ctx
}

/** Soft, low synth pad: three detuned saws through a slowly moving low-pass. */
function startDrone() {
  if (drone) return
  const out = ctx.createGain()
  out.gain.value = 0.16
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 420
  lp.Q.value = 6
  const lfo = ctx.createOscillator()
  const lfoGain = ctx.createGain()
  lfo.frequency.value = 0.05
  lfoGain.gain.value = 260
  lfo.connect(lfoGain).connect(lp.frequency)
  lfo.start()
  const oscs = [55, 82.4, 110.3, 164.8].map((f, i) => {
    const o = ctx.createOscillator()
    o.type = i % 2 ? 'sawtooth' : 'triangle'
    o.frequency.value = f
    o.detune.value = (i - 1.5) * 6
    o.connect(lp)
    o.start()
    return o
  })
  lp.connect(out).connect(master)
  drone = { oscs, lfo, out }
}

export const sound = {
  enabled: true,
  start() {
    if (!this.enabled || !ensure()) return
    ctx.resume()
    startDrone()
    master.gain.cancelScheduledValues(ctx.currentTime)
    master.gain.setTargetAtTime(0.55, ctx.currentTime, 1.2)
  },
  setEnabled(on) {
    this.enabled = on
    if (!ensure()) return
    if (on) this.start()
    else master.gain.setTargetAtTime(0, ctx.currentTime, 0.3)
  },
  /** Door: filtered noise swell + low thump. */
  door() {
    if (!this.enabled || !ensure()) return
    const t = ctx.currentTime
    const len = 1.6
    const buf = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length)
    const src = ctx.createBufferSource()
    src.buffer = buf
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.Q.value = 1.2
    bp.frequency.setValueAtTime(300, t)
    bp.frequency.exponentialRampToValueAtTime(1800, t + 1.2)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(0.35, t + 0.4)
    g.gain.exponentialRampToValueAtTime(0.001, t + len)
    src.connect(bp).connect(g).connect(master)
    src.start(t)
    const o = ctx.createOscillator()
    const og = ctx.createGain()
    o.frequency.setValueAtTime(90, t)
    o.frequency.exponentialRampToValueAtTime(40, t + 0.5)
    og.gain.setValueAtTime(0.4, t)
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.6)
    o.connect(og).connect(master)
    o.start(t)
    o.stop(t + 0.7)
  },
  /** Lights-on shimmer. */
  power() {
    if (!this.enabled || !ensure()) return
    const t = ctx.currentTime
    ;[392, 587.3, 784, 1174.7].forEach((f, i) => {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = 'sine'
      o.frequency.value = f
      g.gain.setValueAtTime(0, t + i * 0.09)
      g.gain.linearRampToValueAtTime(0.09, t + i * 0.09 + 0.05)
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.09 + 1.8)
      o.connect(g).connect(master)
      o.start(t + i * 0.09)
      o.stop(t + i * 0.09 + 2)
    })
  },
}

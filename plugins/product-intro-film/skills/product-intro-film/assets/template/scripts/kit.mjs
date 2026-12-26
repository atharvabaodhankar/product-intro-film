// A small synthesizer for film sound: instruments, sound effects, a reverb and a two-stem mixdown.
// Everything is made from sine waves and filtered noise, so there is nothing to license and every
// sound can be placed on an exact frame. The score that uses it is scripts/audio.mjs.
import { at as file, ensure, writeWav } from './lib.mjs'

const SR = 48000
const TAU = Math.PI * 2
const NOTES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

/** 'F#4' or 'Bb3' to a note number (middle C is 60) */
export function midi(note) {
  if (typeof note === 'number') return note
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(note)
  if (!m) throw new Error(`"${note}" is not a note. Write notes like D4, F#3, Bb2.`)
  return NOTES[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12
}
/** A note name or number to its frequency */
export const hz = (note) => 440 * 2 ** ((midi(note) - 69) / 12)

/**
 * The chords of a key, voiced for this kit. `chord(1)` is the home chord, `chord(5)` the fifth, and so on.
 * Each has a bass note, three pad notes spread wide, and four notes to pluck in turn.
 *   const chord = harmony('D', 'major')     chord(1), chord(5), chord(6), chord(4) is the familiar bright loop
 *   const chord = harmony('A', 'minor')     chord(1), chord(6), chord(3), chord(7) is its darker cousin
 */
export function harmony(root, mode = 'major') {
  const steps = mode === 'minor' ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11]
  const base = NOTES[root[0]] + (root[1] === '#' ? 1 : root[1] === 'b' ? -1 : 0)
  const tone = (degree) => base + steps[(degree - 1) % 7] + 12 * Math.floor((degree - 1) / 7)
  const within = (pc, low) => low + ((((pc - low) % 12) + 12) % 12)
  return (degree, { add } = {}) => {
    const [r, third, fifth] = [tone(degree), tone(degree + 2), tone(degree + 4)]
    const pad = [within(r, 47), within(fifth, 52), within(third, 61)].sort((a, b) => a - b)
    if (add) pad.push(within(tone(degree + add - 1), 62)) // add: 2 or 6 or 7 for color
    const low = within(r, 59)
    return {
      bass: within(r, 35),
      pad,
      arp: [low, within(third, low), within(fifth, low), low + 12],
    }
  }
}

export function createKit({ seconds, seed = 7 }) {
  const N = Math.ceil(seconds * SR)
  const stems = {}
  let dry
  let send
  /** Chooses which file the next sounds go to: 'music' or 'sfx' */
  function to(name) {
    stems[name] ??= { dry: [new Float32Array(N), new Float32Array(N)], send: [new Float32Array(N), new Float32Array(N)] }
    ;({ dry, send } = stems[name])
  }
  to('music')

  // Fixed "random" numbers, so the same score always makes the same file
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }

  /** Adds a mono sound at a time (seconds), with pan (-1 left, 1 right) and a share sent to the reverb */
  function add(at, length, fn, { pan = 0, wet = 0.2, gain = 1 } = {}) {
    const start = Math.round(at * SR)
    const count = Math.round(length * SR)
    const l = Math.cos(((pan + 1) * Math.PI) / 4) * gain
    const r = Math.sin(((pan + 1) * Math.PI) / 4) * gain
    for (let i = 0; i < count; i++) {
      const n = start + i
      if (n < 0 || n >= N) continue
      const v = fn(i / SR, i)
      dry[0][n] += v * l
      dry[1][n] += v * r
      send[0][n] += v * l * wet
      send[1][n] += v * r * wet
    }
  }

  // Instruments: things that play notes ---------------------------------------------------------
  /** A marimba-like pluck: warm, round, friendly. The lead voice of a playful score. */
  function pluck(at, note, vel = 1, opts = {}) {
    const f = hz(note)
    const decay = opts.decay ?? Math.min(0.55, 0.16 + 60 / f)
    add(
      at,
      decay * 6,
      (t) =>
        Math.min(1, t / 0.003) *
        vel *
        0.2 *
        (Math.sin(TAU * f * t) * Math.exp(-t / decay) +
          0.34 * Math.sin(TAU * f * 4 * t) * Math.exp(-t / (decay * 0.25)) +
          0.1 * Math.sin(TAU * f * 10 * t) * Math.exp(-t / 0.012)),
      { wet: 0.3, ...opts }
    )
  }
  /** A soft electric piano: slower and more grown-up than the pluck. The lead voice of a calm score. */
  function keys(at, note, vel = 1, opts = {}) {
    const f = hz(note)
    const decay = opts.decay ?? Math.min(1.4, 0.5 + 110 / f)
    add(
      at,
      decay * 4,
      (t) =>
        Math.min(1, t / 0.006) *
        vel *
        0.17 *
        (Math.sin(TAU * f * t + 0.6 * Math.sin(TAU * f * 2 * t) * Math.exp(-t / 0.18)) * Math.exp(-t / decay) +
          0.12 * Math.sin(TAU * f * 2 * t) * Math.exp(-t / (decay * 0.5))),
      { wet: 0.35, ...opts }
    )
  }
  /** A glassy bell for bright moments: a success, a reveal, a sparkle */
  function bell(at, note, vel = 1, opts = {}) {
    const f = hz(note)
    add(
      at,
      2.2,
      (t) =>
        Math.min(1, t / 0.002) *
        vel *
        0.11 *
        (Math.sin(TAU * f * t) * Math.exp(-t / 0.5) +
          0.45 * Math.sin(TAU * f * 2.76 * t) * Math.exp(-t / 0.22) +
          0.2 * Math.sin(TAU * f * 5.4 * t) * Math.exp(-t / 0.09)),
      { wet: 0.5, ...opts }
    )
  }
  /** A warm held chord, two slightly detuned voices per note, spread left and right */
  function pad(at, length, notes, vel = 1, { swell = 0.5 } = {}) {
    for (const note of notes) {
      const f = hz(note)
      for (const [detune, pan] of [
        [-0.0022, -0.6],
        [0.0022, 0.6],
      ]) {
        const ff = f * (1 + detune)
        add(
          at,
          length + 0.9,
          (t) =>
            Math.min(1, t / swell) *
            Math.min(1, Math.max(0, (length + 0.9 - t) / 0.9)) *
            vel *
            0.026 *
            (Math.sin(TAU * ff * t) + 0.3 * Math.sin(TAU * ff * 2 * t) + 0.1 * Math.sin(TAU * ff * 3 * t)),
          { pan, wet: 0.35 }
        )
      }
    }
  }
  function bass(at, length, note, vel = 1) {
    const f = hz(note)
    add(
      at,
      length,
      (t) =>
        Math.min(1, t / 0.012) *
        Math.min(1, Math.max(0, (length - t) / 0.12)) *
        vel *
        0.125 *
        (Math.sin(TAU * f * t) + 0.45 * Math.sin(TAU * f * 2 * t) + 0.08 * Math.sin(TAU * f * 3 * t)),
      { wet: 0.02 }
    )
  }

  // Drums ---------------------------------------------------------------------------------------
  function kick(at, vel = 1) {
    add(
      at,
      0.4,
      (t) => {
        const phase = TAU * (46 * t + 95 * 0.035 * (1 - Math.exp(-t / 0.035)))
        return vel * 0.34 * Math.sin(phase) * Math.exp(-t / 0.13) * Math.min(1, t / 0.002)
      },
      { wet: 0.03 }
    )
  }
  /** Filtered noise. `low` and `high` are rough band edges in Hz and may be functions of time. */
  function noise(at, length, env, { low = 2000, high = 9000, pan = 0, wet = 0.15, gain = 1 } = {}) {
    let lp1 = 0
    let lp2 = 0
    add(
      at,
      length,
      (t) => {
        const white = rnd() * 2 - 1
        const hi = typeof high === 'function' ? high(t) : high
        const lo = typeof low === 'function' ? low(t) : low
        lp1 += (1 - Math.exp((-TAU * hi) / SR)) * (white - lp1)
        lp2 += (1 - Math.exp((-TAU * lo) / SR)) * (lp1 - lp2)
        return (lp1 - lp2) * env(t) * gain
      },
      { pan, wet }
    )
  }
  const shaker = (at, vel = 1) =>
    noise(at, 0.07, (t) => Math.exp(-t / 0.018) * vel * 0.22, { low: 5000, high: 12000, pan: 0.3, wet: 0.08 })

  // Sound effects: things that happen on a frame of the picture ----------------------------------
  /** A tiny click: a key press, a switch, a lock, a number changing */
  // Effects take pan as a plain number or as { pan }, like the instruments
  const side = (pan) => (typeof pan === 'object' ? (pan?.pan ?? 0) : pan)
  const tick = (at, vel = 1, where = 0) => {
    const pan = side(where)
    noise(at, 0.03, (t) => Math.exp(-t / 0.006) * vel * 0.35, { low: 1800, high: 7000, pan, wet: 0.1 })
    add(at, 0.03, (t) => vel * 0.05 * Math.sin(TAU * 1900 * t) * Math.exp(-t / 0.006), { pan, wet: 0.1 })
  }
  /** A soft rush of air under a wipe or a big move. Start it a frame or two before the move. */
  const whoosh = (at, length = 0.75, vel = 1) =>
    noise(at, length, (t) => Math.sin((Math.PI * t) / length) ** 2 * vel * 0.5, {
      low: (t) => 250 + 500 * Math.sin((Math.PI * t) / length),
      high: (t) => 700 + 3200 * Math.sin((Math.PI * t) / length) ** 2,
      wet: 0.3,
    })
  /** A round little "pop" that slides from one pitch to another: up for arriving, down for leaving */
  const blip = (at, from = 320, to = 880, vel = 1, where = 0) =>
    add(
      at,
      0.2,
      (t) => {
        const k = Math.min(1, t / 0.05)
        const phase =
          TAU * (from * t + ((to - from) * k * Math.min(t, 0.05)) / 2 + (t > 0.05 ? (to - from) * (t - 0.05) : 0))
        return vel * 0.2 * Math.sin(phase) * Math.exp(-t / 0.05) * Math.min(1, t / 0.002)
      },
      { pan: side(where), wet: 0.25 }
    )
  /** Something with weight lands: a low knock with a little body */
  const thud = (at, vel = 1, where = 0) => {
    const pan = side(where)
    noise(at, 0.12, (t) => Math.exp(-t / 0.03) * vel * 0.5, { low: 60, high: 420, pan, wet: 0.1 })
    add(at, 0.18, (t) => vel * 0.16 * Math.sin(TAU * (70 * t + 2.2 * (1 - Math.exp(-t / 0.03)))) * Math.exp(-t / 0.06), {
      pan,
      wet: 0.05,
    })
  }
  /** Air that builds toward a moment and stops on it. `at` is when it ends. */
  const riser = (at, length = 1.2, vel = 1) =>
    noise(at - length, length, (t) => (t / length) ** 2 * vel * 0.22 * (t > length - 0.05 ? (length - t) / 0.05 : 1), {
      low: 400,
      high: (t) => 900 + 5000 * (t / length) ** 2,
      wet: 0.3,
    })
  /** A run of small ticks: typing, counting, data arriving */
  function typing(from, to, vel = 1) {
    for (let t = from; t < to; t += 0.062 + rnd() * 0.03) tick(t, (0.3 + rnd() * 0.25) * vel, (rnd() - 0.5) * 0.5)
  }

  // Reverb: four combs and two allpasses per side ----------------------------------------------
  function reverb(input, shift) {
    const out = new Float32Array(N)
    for (const [delay, feedback] of [
      [1687, 0.8],
      [1601, 0.79],
      [2053, 0.77],
      [2251, 0.76],
    ]) {
      const d = delay + shift
      const buf = new Float32Array(d)
      let low = 0
      for (let i = 0; i < N; i++) {
        const y = buf[i % d]
        low += 0.35 * (y - low) // the echoes get darker each time round
        buf[i % d] = input[i] + low * feedback
        out[i] += y * 0.25
      }
    }
    for (const delay of [245, 605]) {
      const d = delay + shift
      const buf = new Float32Array(d)
      for (let i = 0; i < N; i++) {
        const delayed = buf[i % d]
        const x = out[i]
        buf[i % d] = x + delayed * 0.5
        out[i] = delayed - x * 0.5
      }
    }
    return out
  }

  /** Mixes each stem with its reverb, fades the end, soft-limits, and writes public/music.wav and public/sfx.wav */
  async function write({ fadeOut = 1.6 } = {}) {
    to('music')
    to('sfx')
    const fadeFrom = (seconds - fadeOut) * SR
    const mixed = {}
    for (const [name, stem] of Object.entries(stems)) {
      const wet = [reverb(stem.send[0], 0), reverb(stem.send[1], 23)]
      mixed[name] = [0, 1].map((c) => {
        const ch = new Float32Array(N)
        for (let i = 0; i < N; i++) {
          const fade = i < fadeFrom ? 1 : Math.max(0, 1 - (i - fadeFrom) / (fadeOut * SR)) ** 2
          ch[i] = (stem.dry[c][i] + wet[c][i] * 0.9) * fade
        }
        return ch
      })
    }
    // One gain for both files, from the peak of their sum, so their balance stays as written
    let peak = 1e-9
    for (let c = 0; c < 2; c++)
      for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(mixed.music[c][i] + mixed.sfx[c][i]))
    const gain = 0.82 / peak
    await ensure('public')
    // A picture of loudness over time for each file, one mark per second. It is the nearest thing to
    // hearing the score: the big moments should be the loud marks, and no stretch should be empty by accident.
    const strip = (channels) => {
      const perSecond = []
      for (const ch of channels)
        for (let i = 0; i < N; i++) {
          const s = Math.floor(i / SR)
          perSecond[s] = (perSecond[s] ?? 0) + ch[i] * ch[i]
        }
      return perSecond
        .map((sum) => 10 * Math.log10(sum / (SR * 2) + 1e-9))
        .map((d) => (d < -50 ? '_' : d < -38 ? '.' : d < -30 ? '-' : d < -24 ? '=' : d < -18 ? '+' : '#'))
        .join('')
    }
    console.log(`${seconds.toFixed(1)} s of sound, one mark per second:  _ silent  . - = +  # loud`)
    for (const [name, channels] of Object.entries(mixed)) {
      for (const ch of channels) for (let i = 0; i < N; i++) ch[i] = Math.tanh(ch[i] * gain * 1.15) / Math.tanh(1.15)
      await writeWav(file('public', `${name}.wav`), channels, SR)
      console.log(`${name.padEnd(6)}${strip(channels)}`)
    }
  }

  return { to, add, rnd, pluck, keys, bell, pad, bass, kick, noise, shaker, tick, whoosh, blip, thud, riser, typing, write }
}

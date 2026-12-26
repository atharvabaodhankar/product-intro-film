// Composes the soundtrack in code: a soft bed in D major and sound effects on the frames of the film.
// Everything is synthesized here, so there is nothing to license. Writes public/music.wav and public/sfx.wav.
//   node scripts/audio.mjs
import { writeFile } from 'node:fs/promises'
import { after, apiMarks, cue, FPS, parts, total } from '../src/timeline.ts'

const SR = 48000
const seconds = total / FPS + 0.5
const N = Math.ceil(seconds * SR)
const bus = () => [new Float32Array(N), new Float32Array(N)]
let dry = bus()
let send = bus() // goes to the reverb
const T = (frame) => frame / FPS

let seed = 7
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0
  return seed / 4294967296
}
const hz = (note) => {
  const m = /^([A-G])(#?)(\d)$/.exec(note)
  const semis = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0) + (Number(m[3]) + 1) * 12
  return 440 * 2 ** ((semis - 69) / 12)
}
/** Adds a mono sound at a time, with pan (-1 left, 1 right) and a share sent to the reverb */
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
const TAU = Math.PI * 2

// Instruments ---------------------------------------------------------------------------------
/** A marimba-like pluck: a fundamental, a quick upper partial and a tiny knock */
function pluck(at, note, vel = 1, opts = {}) {
  const f = typeof note === 'number' ? note : hz(note)
  const decay = opts.decay ?? Math.min(0.55, 0.16 + 60 / f)
  add(
    at,
    decay * 6,
    (t) => {
      const attack = Math.min(1, t / 0.003)
      return (
        attack *
        vel *
        0.2 *
        (Math.sin(TAU * f * t) * Math.exp(-t / decay) +
          0.34 * Math.sin(TAU * f * 4 * t) * Math.exp(-t / (decay * 0.25)) +
          0.1 * Math.sin(TAU * f * 10 * t) * Math.exp(-t / 0.012))
      )
    },
    { wet: 0.3, ...opts }
  )
}
/** A glassy bell for bright moments */
function bell(at, note, vel = 1, opts = {}) {
  const f = typeof note === 'number' ? note : hz(note)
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
function pad(at, length, notes, vel = 1) {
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
        (t) => {
          const env = Math.min(1, t / 0.5) * Math.min(1, Math.max(0, (length + 0.9 - t) / 0.9))
          return (
            env *
            vel *
            0.026 *
            (Math.sin(TAU * ff * t) + 0.3 * Math.sin(TAU * ff * 2 * t) + 0.1 * Math.sin(TAU * ff * 3 * t))
          )
        },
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
    (t) => {
      const env = Math.min(1, t / 0.012) * Math.min(1, Math.max(0, (length - t) / 0.12))
      return (
        env *
        vel *
        0.125 *
        (Math.sin(TAU * f * t) + 0.45 * Math.sin(TAU * f * 2 * t) + 0.08 * Math.sin(TAU * f * 3 * t))
      )
    },
    { wet: 0.02 }
  )
}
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
      const a = 1 - Math.exp((-TAU * hi) / SR)
      const b = 1 - Math.exp((-TAU * lo) / SR)
      lp1 += a * (white - lp1)
      lp2 += b * (lp1 - lp2)
      return (lp1 - lp2) * env(t) * gain
    },
    { pan, wet }
  )
}
const shaker = (at, vel) =>
  noise(at, 0.07, (t) => Math.exp(-t / 0.018) * vel * 0.22, { low: 5000, high: 12000, pan: 0.3, wet: 0.08 })
const tick = (at, vel = 1, pan = 0) => {
  noise(at, 0.03, (t) => Math.exp(-t / 0.006) * vel * 0.35, { low: 1800, high: 7000, pan, wet: 0.1 })
  add(at, 0.03, (t) => vel * 0.05 * Math.sin(TAU * 1900 * t) * Math.exp(-t / 0.006), { pan, wet: 0.1 })
}
/** A soft rush of air for the color wipes */
const whoosh = (at, length = 0.75, vel = 1) =>
  noise(at, length, (t) => Math.sin((Math.PI * t) / length) ** 2 * vel * 0.5, {
    low: (t) => 250 + 500 * Math.sin((Math.PI * t) / length),
    high: (t) => 700 + 3200 * Math.sin((Math.PI * t) / length) ** 2,
    wet: 0.3,
  })
/** A round little "pop", like the logo landing */
const blip = (at, from = 320, to = 880, vel = 1, pan = 0) =>
  add(
    at,
    0.2,
    (t) => {
      const k = Math.min(1, t / 0.05)
      const phase =
        TAU *
        (from * t + ((to - from) * k * Math.min(t, 0.05)) / 2 + (t > 0.05 ? (to - from) * (t - 0.05) : 0))
      return vel * 0.2 * Math.sin(phase) * Math.exp(-t / 0.05) * Math.min(1, t / 0.002)
    },
    { pan, wet: 0.25 }
  )

// Music ----------------------------------------------------------------------------------------
const chords = {
  D: { bass: 'D2', pad: ['D3', 'A3', 'F#4'], arp: ['D4', 'F#4', 'A4', 'D5'] },
  A: { bass: 'A2', pad: ['C#3', 'A3', 'E4'], arp: ['C#4', 'E4', 'A4', 'C#5'] },
  Bm: { bass: 'B1', pad: ['B2', 'F#3', 'D4'], arp: ['B3', 'D4', 'F#4', 'B4'] },
  G: { bass: 'G2', pad: ['B2', 'G3', 'D4'], arp: ['B3', 'D4', 'G4', 'B4'] },
  Em: { bass: 'E2', pad: ['E3', 'G3', 'B3'], arp: ['E4', 'G4', 'B4', 'E5'] },
}
const mark = {
  homework: T(parts.homework.from),
  wipeNot: T(parts.not.from),
  not: T(cue('not', 'not') + 2),
  cut: T(cue('reveal', 'this') - 2),
  word: T(cue('reveal', 'tallystick')),
  story: T(parts.freeze.from),
  change: T(cue('melt', 'change')),
  melt: T(cue('melt', 'melts') - 3),
  api: T(parts.api.from),
  close: T(parts.close.from),
  name: T(cue('close', 'tallystick')),
  end: T(total),
}

// 1. The problem: two slow, slightly wistful chords and a lone pluck
{
  const length = mark.homework - 0.3
  const bar = length / 3
  ;['Bm', 'G', 'Bm'].forEach((name, i) => {
    pad(0.2 + i * bar, bar, chords[name].pad, 0.9)
    bass(0.2 + i * bar, bar * 0.9, chords[name].bass, 0.45)
  })
  ;[
    [0.5, 'F#5'],
    [1.25, 'D5'],
    [2.5, 'B4'],
    [4.5, 'F#5'],
    [5.25, 'E5'],
    [6.5, 'D5'],
    [8.5, 'F#5'],
    [9.25, 'D5'],
    [10.5, 'B4'],
  ].forEach(([beat, note]) => {
    const at = 0.2 + (beat * bar) / 4
    if (at < length - 0.2) {
      pluck(at, note, 0.75, { pan: -0.2 })
      pluck(at + bar / 8 + 0.02, note, 0.22, { pan: 0.4 }) // echo
    }
  })
}
// 2. The homework: a pulse that grows, leaning on the chord that wants to resolve
{
  const start = mark.homework + 0.55
  const length = mark.wipeNot - start
  const beats = Math.max(8, Math.round(length / 0.6))
  const beat = length / beats
  pad(start, length * 0.5, chords.Em.pad, 0.9)
  pad(start + length * 0.5, length * 0.5, ['E3', 'A3', 'C#4'], 1)
  for (let i = 0; i < beats * 2; i++) {
    const grow = 0.25 + (0.6 * i) / (beats * 2)
    pluck(start + (i * beat) / 2, i < beats ? 'E3' : 'A2', grow, { decay: 0.09, wet: 0.12 })
  }
  bass(start, length * 0.5, 'E2', 0.5)
  bass(start + length * 0.5, length * 0.5 - 0.1, 'A1', 0.6)
  // A rise into the wipe
  noise(mark.wipeNot - 1.1, 1.3, (t) => (t / 1.3) ** 2 * 0.22 * (t > 1.25 ? (1.3 - t) / 0.05 : 1), {
    low: 400,
    high: (t) => 900 + 5000 * (t / 1.3) ** 2,
    wet: 0.3,
  })
}
// 3. "Not anymore.": the resolution, one confident chord
{
  kick(mark.not, 1.1)
  bass(mark.not, 1.6, 'D2', 0.9)
  ;['D3', 'A3', 'D4', 'F#4', 'A4', 'D5'].forEach((note, i) =>
    pluck(mark.not + i * 0.012, note, 0.95, { pan: (i - 2.5) * 0.14 })
  )
  pad(mark.not, mark.cut - mark.not - 0.25, chords.D.pad, 1.2)
}
// 4. The logo: a pop, then a bright run up as the name rises
{
  pad(mark.cut, mark.story - mark.cut, ['D3', 'A3', 'E4', 'F#4'], 1.1)
  bass(mark.cut, mark.story - mark.cut - 0.1, 'D2', 0.6)
  ;['D5', 'F#5', 'A5', 'D6'].forEach((note, i) =>
    bell(mark.word + i * 0.075, note, 0.8, { pan: -0.3 + i * 0.2 })
  )
}
// 5. The story: the main groove, I V vi IV
function groove(start, end, { drums = true, bells = false, loud = 1 } = {}) {
  const length = end - start
  const beats = Math.max(2, Math.round(length / 0.59))
  const beat = length / beats
  const order = ['D', 'A', 'Bm', 'G']
  const shape = [0, 2, 1, 2, 3, 2, 1, 2]
  const tune = ['A5', 'F#5', 'E5', 'D5', 'B5', 'A5', 'F#5', 'E5']
  for (let b = 0; b < beats; b++) {
    const chord = chords[order[Math.floor(b / 4) % 4]]
    const at = start + b * beat
    if (b % 4 === 0) {
      const hold = Math.min(4, beats - b) * beat
      pad(at, hold, chord.pad, 0.85 * loud)
      bass(at, Math.min(hold, beat * 1.6), chord.bass, 0.75 * loud)
      if (beats - b > 2) bass(at + beat * 2.5, beat * 1.2, chord.bass, 0.55 * loud)
      if (bells) bell(at, tune[Math.floor(b / 4) % 8], 0.5, { pan: 0.35 })
    }
    for (let half = 0; half < 2; half++) {
      const step = (b % 4) * 2 + half
      pluck(at + (half * beat) / 2, chord.arp[shape[step]], (half ? 0.5 : 0.72) * loud, {
        pan: half ? 0.28 : -0.28,
      })
      if (drums) shaker(at + (half * beat) / 2, half ? 0.9 : 0.5)
    }
    if (drums && b % 2 === 0) kick(at, b % 4 === 0 ? 0.8 : 0.6)
    if (drums && b % 2 === 1) tick(at, 0.5, -0.2)
  }
}
groove(mark.story, T(parts.twin.from), { drums: true })
groove(T(parts.twin.from), mark.change, { drums: true, bells: true })
// 6. The melt: the drums stop and the tune slides down
{
  pad(mark.change, mark.api - mark.change, chords.Bm.pad, 1)
  bass(mark.change, mark.api - mark.change - 0.2, 'B1', 0.6)
  ;['B4', 'A4', 'F#4', 'E4', 'D4', 'B3'].forEach((note, i) =>
    pluck(mark.melt + 0.12 * i + 0.022 * i * i, note, 0.8 - i * 0.07, { pan: -0.2 })
  )
  // The slide itself
  add(
    mark.melt,
    1.3,
    (t) => {
      const f = 370 * 2 ** (-(t / 1.3) * 1.1)
      return (
        0.07 *
          Math.sin(
            TAU * ((370 * 1.3) / (1.1 * Math.LN2)) * (1 - 2 ** (-(t / 1.3) * 1.1)) +
              0.4 * Math.sin(TAU * 5 * t)
          ) *
          Math.sin((Math.PI * t) / 1.3) +
        0 * f
      )
    },
    { pan: -0.2, wet: 0.4 }
  )
}
// 7. The API: the groove comes back, lighter on its feet
groove(mark.api + 0.5, mark.close, { drums: true, bells: false })
// 8. The close: one big warm chord, a run up with the letters, and a last bell
{
  kick(mark.name, 1.1)
  bass(mark.name, 3.2, 'D2', 0.95)
  pad(mark.name, mark.end - mark.name - 1.2, ['D3', 'A3', 'D4', 'F#4', 'E4'], 1.3)
  ;['D4', 'F#4', 'A4', 'B4', 'D5', 'F#5', 'A5', 'B5', 'D6', 'F#6'].forEach((note, i) =>
    pluck(mark.name + i * 0.05, note, 0.6, { pan: -0.5 + i * 0.11 })
  )
  const tag = T(cue('close', 'blockchain'))
  ;['A4', 'D5', 'F#5'].forEach((note, i) => pluck(tag + i * 0.16, note, 0.5))
  const url = T(after('close', 'part') + 8)
  blip(url, 420, 980, 0.8)
  bell(url + 0.05, 'D6', 0.7)
  bell(url + 0.05, 'A5', 0.5, { pan: -0.3 })
}

// Everything so far is music. The effects go to their own file, so the music can step back under a voice
// without taking them with it.
const music = { dry, send }
dry = bus()
send = bus()

// Sound effects, on the frames of the picture --------------------------------------------------
// The drip wipes
for (const from of [parts.homework.from, parts.not.from, parts.api.from, parts.close.from])
  whoosh(T(from) - 0.05, 0.85)
// The number is edited
{
  const at = T(cue('hook', 'number') - 6)
  tick(at, 0.9, 0.3)
  tick(at + 0.07, 0.7, 0.3)
  pluck(at + 0.1, 'C5', 0.4, { pan: 0.3, decay: 0.2 }) // the one note outside the key: something is off
  blip(T(cue('hook', 'later')), 500, 300, 0.5, -0.3) // the second copy slides out
}
// The homework lands, each piece heavier than the last
;[
  [cue('homework', 'wallet'), 'B3', -0.3],
  [cue('homework', 'secret'), 'A3', 0.3],
  [cue('homework', 'coins'), 'G3', -0.25],
  [cue('homework', 'smart'), 'E3', 0.3],
  [after('homework', 'contract') + 7, 'C#3', -0.1],
].forEach(([frame, note, pan]) => {
  const at = T(frame) + 0.2 // when the chip lands
  pluck(at, note, 0.85, { pan, decay: 0.16 })
  noise(at, 0.12, (t) => Math.exp(-t / 0.03) * 0.5, { low: 60, high: 420, pan, wet: 0.1 })
})
// The logo pops in
blip(mark.cut + 2 / FPS, 300, 820, 1)
// Picking and freezing the file
blip(T(parts.freeze.from + 2), 260, 520, 0.5)
tick(T(cue('freeze', 'freeze')), 1.2)
pluck(T(cue('freeze', 'freeze')) + 0.03, 'A5', 0.4)
// The fingerprint settles out of noise
{
  const at = T(cue('fingerprint', 'fingerprint'))
  blip(at, 500, 760, 0.45)
  for (let i = 0; i < 22; i++) tick(at + 0.33 + i * 0.035, 0.28 + rnd() * 0.2, (rnd() - 0.5) * 0.8)
  bell(at + 0.33 + 22 * 0.035, 'A5', 0.5)
}
// The pop arrives and its six flavors pour in, one note each
blip(T(cue('twin', 'think') + 4), 280, 700, 0.8)
;['D4', 'F#4', 'A4', 'B4', 'D5', 'F#5'].forEach((note, i) =>
  pluck(T(cue('twin', 'twin')) + (i + 0.4) * (1 / 6), note, 0.7, { pan: -0.3 + i * 0.12 })
)
// The halves part
blip(T(cue('twin', 'you')), 520, 360, 0.6, -0.5)
blip(T(cue('twin', 'the')), 360, 520, 0.6, 0.5)
// Frozen: a short breath of cold and a scatter of glassy bells
{
  const at = T(cue('twin', 'frozen'))
  noise(at, 0.5, (t) => Math.exp(-t / 0.14) * 0.3, { low: 3500, high: 12000, pan: 0.4, wet: 0.5 })
  ;['A6', 'D7', 'F#6', 'B6', 'E7'].forEach((note, i) =>
    bell(at + 0.1 + i * 0.09, note, 0.42, { pan: 0.2 + (i % 2) * 0.4 })
  )
  ;[0, 1, 2].forEach((i) => blip(T(cue('twin', 'public') + i * 4), 420 + i * 60, 560 + i * 60, 0.35, 0.6))
  tick(T(cue('twin', 'nobody') + 4), 1, 0.4) // the lock
}
// A copy arrives, its half appears, the halves match
blip(T(cue('check', 'copy') - 4), 300, 460, 0.5, -0.6)
blip(T(cue('check', 'same')), 280, 700, 0.7, -0.3)
{
  const at = T(cue('check', 'match') - 5) + 0.13
  tick(at, 1.3, 0.2)
  kick(at, 0.5)
  bell(at + 0.02, 'A5', 0.8, { pan: 0.1 })
  bell(at + 0.13, 'D6', 0.9, { pan: 0.3 })
}
// One letter changes
{
  const at = T(cue('melt', 'letter') - 4)
  tick(at, 0.9, -0.6)
  tick(at + 0.07, 0.7, -0.6)
  pluck(at + 0.1, 'C5', 0.4, { pan: -0.6, decay: 0.2 })
}
// Typing the request, then the answer
{
  const start = T(apiMarks.type)
  const end = T(apiMarks.typed)
  for (let t = start; t < end; t += 0.062 + rnd() * 0.03) tick(t, 0.3 + rnd() * 0.25, (rnd() - 0.5) * 0.5)
  blip(T(apiMarks.card), 260, 480, 0.5)
  tick(T(apiMarks.answer), 1)
  pluck(T(apiMarks.answer) + 0.02, 'A5', 0.5)
  bell(T(apiMarks.anchored), 'A5', 0.7)
  bell(T(apiMarks.anchored) + 0.11, 'D6', 0.8, { pan: 0.2 })
  ;[0, 1, 2].forEach((i) =>
    blip(
      T(Math.max(after('api', 'call'), apiMarks.typed) + 4 + i * 5),
      420 + i * 70,
      620 + i * 70,
      0.4,
      -0.4 + i * 0.4
    )
  )
}

// Reverb: four combs and two allpasses per side ------------------------------------------------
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

// Mix, fade out, soft-limit, and write ---------------------------------------------------------
const fadeFrom = (mark.end - 1.6) * SR
function mixdown(stem) {
  const wet = [reverb(stem.send[0], 0), reverb(stem.send[1], 23)]
  return [0, 1].map((c) => {
    const ch = new Float32Array(N)
    for (let i = 0; i < N; i++) {
      const fade = i < fadeFrom ? 1 : Math.max(0, 1 - (i - fadeFrom) / (1.6 * SR)) ** 2
      ch[i] = (stem.dry[c][i] + wet[c][i] * 0.9) * fade
    }
    return ch
  })
}
const stems = { music: mixdown(music), sfx: mixdown({ dry, send }) }
let peak = 0
for (let c = 0; c < 2; c++)
  for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(stems.music[c][i] + stems.sfx[c][i]))
const gain = 0.82 / peak
const perSecond = []
for (const [name, mixed] of Object.entries(stems)) {
  const pcm = Buffer.alloc(44 + N * 4)
  pcm.write('RIFF', 0)
  pcm.writeUInt32LE(36 + N * 4, 4)
  pcm.write('WAVEfmt ', 8)
  pcm.writeUInt32LE(16, 16)
  pcm.writeUInt16LE(1, 20)
  pcm.writeUInt16LE(2, 22)
  pcm.writeUInt32LE(SR, 24)
  pcm.writeUInt32LE(SR * 4, 28)
  pcm.writeUInt16LE(4, 32)
  pcm.writeUInt16LE(16, 34)
  pcm.write('data', 36)
  pcm.writeUInt32LE(N * 4, 40)
  for (let i = 0; i < N; i++) {
    for (let c = 0; c < 2; c++) {
      const v = Math.tanh(mixed[c][i] * gain * 1.15) / Math.tanh(1.15)
      pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), 44 + i * 4 + c * 2)
      const s = Math.floor(i / SR)
      perSecond[s] = (perSecond[s] ?? 0) + v * v
    }
  }
  await writeFile(new URL(`../public/${name}.wav`, import.meta.url), pcm)
}
// A quick picture of loudness over time, one mark per second
const db = perSecond.map((sum) => 10 * Math.log10(sum / (SR * 2) + 1e-9))
console.log('music.wav and sfx.wav', seconds.toFixed(1), 's, peak before gain', peak.toFixed(2))
console.log(
  db
    .map((d) => (d < -50 ? '_' : d < -32 ? '.' : d < -26 ? '-' : d < -20 ? '=' : d < -14 ? '+' : '#'))
    .join('')
)

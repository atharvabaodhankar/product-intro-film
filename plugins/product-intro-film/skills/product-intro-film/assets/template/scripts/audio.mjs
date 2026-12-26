// The film's sound, written as a score: music that follows the story, and effects on the frames of the picture.
// Writes public/music.wav and public/sfx.wav.          node scripts/audio.mjs
//
// THIS IS A STARTER SCORE. It keeps time with whatever script it is given, but it does not know the story.
// Rewrite the music section by section for the film's own arc, and add one effect for each thing that
// moves on screen. See references/sound.md in the skill, and examples/tallystick/audio.mjs for a finished one.
import { cue, FPS, parts, total } from '../src/timeline.ts'
import { createKit, harmony } from './kit.mjs'

const T = (frame) => frame / FPS
const k = createKit({ seconds: total / FPS + 0.5 })
const all = Object.values(parts)

// The key and the feel: choose them from the brand (references/sound.md)
const chord = harmony('D', 'major')
const BEAT = 0.59 // seconds; about 102 beats a minute
const lead = k.pluck // k.keys for a calmer film

// Where the story turns. Name the moments, then write music between them.
const mark = {
  show: T(parts.show.from),
  product: T(cue('show', 'product')),
  close: T(parts.close.from),
  name: T(cue('close', 'your')),
  end: T(total),
}

// 1. The problem: two slow chords that do not settle, and a lone note now and then
{
  const length = mark.product - 0.4
  const bar = length / 2
  ;[6, 4].forEach((degree, i) => {
    k.pad(0.2 + i * bar, bar, chord(degree).pad, 0.9)
    k.bass(0.2 + i * bar, bar * 0.9, chord(degree).bass, 0.45)
  })
  ;[0.5, 1.5, 2.75].forEach((beat, i) => {
    const at = 0.2 + (beat * bar) / 2
    if (at < length - 0.2) lead(at, chord(6).arp[3 - i], 0.7, { pan: -0.2 })
  })
}
// 2. The turn: one confident home chord, exactly on the word, with a breath of nothing before it
{
  k.kick(mark.product, 1.1)
  k.bass(mark.product, 1.6, chord(1).bass, 0.9)
  ;[...chord(1).pad, ...chord(1).arp].forEach((note, i) => lead(mark.product + i * 0.012, note, 0.85, { pan: (i - 3) * 0.12 }))
}
// 3. The product at work: a groove that keeps moving, home - fifth - sixth - fourth
function groove(start, end, { drums = true, loud = 1 } = {}) {
  const beats = Math.max(2, Math.round((end - start) / BEAT))
  const beat = (end - start) / beats
  const order = [1, 5, 6, 4]
  const shape = [0, 2, 1, 2, 3, 2, 1, 2]
  for (let b = 0; b < beats; b++) {
    const c = chord(order[Math.floor(b / 4) % 4])
    const at = start + b * beat
    if (b % 4 === 0) {
      const hold = Math.min(4, beats - b) * beat
      k.pad(at, hold, c.pad, 0.85 * loud)
      k.bass(at, Math.min(hold, beat * 1.6), c.bass, 0.75 * loud)
    }
    for (let half = 0; half < 2; half++) {
      lead(at + (half * beat) / 2, c.arp[shape[(b % 4) * 2 + half]], (half ? 0.5 : 0.72) * loud, { pan: half ? 0.28 : -0.28 })
      if (drums) k.shaker(at + (half * beat) / 2, half ? 0.9 : 0.5)
    }
    if (drums && b % 2 === 0) k.kick(at, b % 4 === 0 ? 0.8 : 0.6)
    if (drums && b % 2 === 1) k.tick(at, 0.5, -0.2)
  }
}
groove(mark.product + BEAT, mark.close)
// 4. The close: one big warm chord, a run up with the letters of the name, and a last bell
{
  k.kick(mark.name, 1.1)
  k.bass(mark.name, 3.2, chord(1).bass, 0.95)
  k.pad(mark.name, mark.end - mark.name - 1.2, chord(1, { add: 2 }).pad, 1.3)
  const run = [...chord(1).arp, ...chord(1).arp.map((n) => n + 12)]
  run.forEach((note, i) => lead(mark.name + i * 0.06, note, 0.6, { pan: -0.5 + i * 0.14 }))
  k.bell(mark.name + run.length * 0.06, chord(1).arp[3] + 12, 0.7)
}

// Effects go to their own file, so the music can step back under the voice without taking them with it
k.to('sfx')
// A rush of air under every change of scene
for (const part of all.slice(1)) k.whoosh(T(part.from) - 0.05, 0.85)
// PLACEHOLDER: the square becomes the product
k.blip(mark.product, 300, 820, 0.9)

await k.write()

// Writes captions timed to the narration: out/<slug>.srt. Most people in a feed watch with the sound off.
import { writeFile } from 'node:fs/promises'
import { film, script } from '../src/script.ts'
import { FPS, parts } from '../src/timeline.ts'
import { at, ensure } from './lib.mjs'

const stamp = (seconds) => {
  const ms = Math.max(0, Math.round(seconds * 1000))
  const p = (n, width = 2) => String(n).padStart(width, '0')
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`
}
const sentences = (text) => text.split(/(?<=[.?!:…])\s+/).map((s) => s.trim()).filter(Boolean)
/** At most two lines of about 42 characters; longer sentences become several captions */
function pieces(sentence) {
  const words = sentence.split(/\s+/)
  const count = Math.ceil(sentence.length / 84)
  const size = sentence.length / count
  const out = ['']
  for (const word of words) {
    if (out.at(-1).length + word.length > size && out.length < count && out.at(-1)) out.push('')
    out[out.length - 1] += (out.at(-1) ? ' ' : '') + word
  }
  return out.map((piece) => {
    if (piece.length <= 42) return piece
    const mid = piece.length / 2
    const spaces = [...piece.matchAll(/ /g)].map((m) => m.index)
    const cut = spaces.reduce((best, i) => (Math.abs(i - mid) < Math.abs(best - mid) ? i : best), spaces[0])
    return `${piece.slice(0, cut)}\n${piece.slice(cut + 1)}`
  })
}

const cues = []
for (const beat of script) {
  const part = parts[beat.id]
  if (!beat.text.trim() || part.words.length === 0) continue
  const base = part.say / FPS - part.start
  const shown = sentences(beat.text)
  const said = sentences(beat.say ?? beat.text)
  // Time each sentence by the words that were spoken; if the two do not line up, show the beat as one
  const spans = []
  if (shown.length === said.length) {
    let w = 0
    for (const s of said) {
      const n = s.split(/\s+/).filter((x) => /[\p{L}\p{N}]/u.test(x)).length
      spans.push([part.words[w]?.start ?? part.start, part.words[Math.min(w + n, part.words.length) - 1]?.end ?? part.end])
      w += n
    }
  }
  const list = spans.length ? shown.map((s, i) => [s, spans[i]]) : [[shown.join(' '), [part.words[0].start, part.words.at(-1).end]]]
  for (const [sentence, [from, to]] of list) {
    const bits = pieces(sentence)
    let done = 0
    const flat = bits.map((b) => b.replace('\n', ' ').length)
    const whole = flat.reduce((a, b) => a + b, 0)
    bits.forEach((bit, i) => {
      const a = from + ((to - from) * done) / whole
      done += flat[i]
      cues.push([base + a, base + from + ((to - from) * done) / whole, bit])
    })
  }
}
// Each caption stays until the next one starts, or a moment after its last word
const lines = cues.map(([from, to, text], i) => {
  const next = cues[i + 1]?.[0] ?? Infinity
  const until = Math.min(next, Math.max(to + 0.5, from + 1))
  return `${i + 1}\n${stamp(from)} --> ${stamp(until)}\n${text}\n`
})
await ensure('out')
await writeFile(at('out', `${film.slug}.srt`), lines.join('\n'))
console.log(`${cues.length} captions -> out/${film.slug}.srt`)

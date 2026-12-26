import { voice } from './voice-data.ts'

export const FPS = 30
const f = (seconds: number) => Math.round(seconds * FPS)

/** Seconds of picture before the voice starts and after it ends, per part. `min` is the shortest the part may be. */
const shape: Record<string, { lead: number; tail: number; min?: number }> = {
  hook: { lead: 0.6, tail: 0.6 },
  homework: { lead: 0.8, tail: 0.6 },
  not: { lead: 0.7, tail: 0.6 },
  reveal: { lead: 0.35, tail: 1.3 },
  freeze: { lead: 0.3, tail: 0.6 },
  fingerprint: { lead: 0.2, tail: 0.3 },
  twin: { lead: 0.3, tail: 0.5 },
  check: { lead: 0.3, tail: 0.9 },
  melt: { lead: 0.15, tail: 1.4 },
  api: { lead: 0.9, tail: 1.2, min: 6.4 },
  close: { lead: 1.0, tail: 2.8 },
}

type Part = {
  id: string
  /** First frame of the part */
  from: number
  /** Frame the voice starts */
  say: number
  /** First frame of the next part */
  to: number
  /** Where this part sits in the narration file, in seconds */
  start: number
  end: number
  words: { w: string; start: number; end: number }[]
}

let at = 0
export const parts: Record<string, Part> = {}
for (const seg of voice.segments) {
  const { lead, tail, min = 0 } = shape[seg.id]
  const from = at
  const say = from + f(lead)
  const to = Math.max(say + f(seg.end - seg.start + tail), from + f(min))
  parts[seg.id] = { id: seg.id, from, say, to, start: seg.start, end: seg.end, words: seg.words }
  at = to
}
export const total = at
export const hasVoice = voice.real

/**
 * The frame a spoken word starts, two frames early so type lands with the voice.
 * `nth` picks a later use of the same word.
 */
export function cue(id: string, word: string, nth = 0) {
  const part = parts[id]
  const hits = part.words.filter((w) => w.w === word)
  const hit = hits[nth] ?? hits.at(-1)
  if (!hit) throw new Error(`"${word}" is not spoken in "${id}"`)
  return part.say + f(hit.start - part.start) - 2
}
/** The frame a spoken word ends */
export function after(id: string, word: string, nth = 0) {
  const part = parts[id]
  const hits = part.words.filter((w) => w.w === word)
  const hit = hits[nth] ?? hits.at(-1)
  if (!hit) throw new Error(`"${word}" is not spoken in "${id}"`)
  return part.say + f(hit.end - part.start)
}

/** Frames inside the API scene, shared by the picture and the sound */
const api = parts.api
export const apiMarks = {
  headline: api.from + 12,
  card: api.from + 22,
  type: api.from + 32,
  typed: api.from + 32 + 54,
  answer: api.from + 32 + 54 + 8,
  anchored: api.from + 32 + 54 + 8 + 32,
}

/** How loud the music is at a frame: it steps well back while the voice speaks */
export function musicVolume(frame: number) {
  if (!hasVoice) return 1
  let speaking = 0
  for (const part of Object.values(parts)) {
    const from = part.say
    const to = part.say + f(part.end - part.start)
    const ramp = Math.min(1, Math.max(0, (frame - from + 8) / 8), Math.max(0, (to + 12 - frame) / 12))
    speaking = Math.max(speaking, ramp)
  }
  return 0.42 - 0.24 * speaking
}
/** Sound effects stay audible under the voice */
export const sfxVolume = hasVoice ? 0.55 : 1

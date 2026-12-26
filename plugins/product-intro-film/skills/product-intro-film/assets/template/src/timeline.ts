import { script } from './script.ts'
import { voice } from './voice-data.ts'

export const FPS = 30
/** How many frames a scene change takes. Wipes use it, and scenes stay mounted this long (plus a little) so a wipe has something to cover. */
export const WIPE = 22
const f = (seconds: number) => Math.round(seconds * FPS)

export type Part = {
  id: string
  /** First frame of the beat */
  from: number
  /** Frame the voice starts */
  say: number
  /** First frame of the next beat */
  to: number
  /** Where this beat sits in the narration file, in seconds */
  start: number
  end: number
  words: { w: string; start: number; end: number }[]
}

let at = 0
export const parts: Record<string, Part> = {}
for (const seg of voice.segments) {
  const beat = script.find((b) => b.id === seg.id)
  if (!beat) throw new Error(`The narration has a beat "${seg.id}" that the script does not. Run the voice step again.`)
  const { lead = 0.3, tail = 0.5, min = 0 } = beat
  const silent = seg.words.length === 0
  const from = at
  const say = from + (silent ? 0 : f(lead))
  const to = Math.max(silent ? from : say + f(seg.end - seg.start + tail), from + f(min))
  if (to <= from) throw new Error(`The beat "${seg.id}" has no narration and no "min", so it has no length.`)
  parts[seg.id] = { id: seg.id, from, say, to, start: seg.start, end: seg.end, words: seg.words }
  at = to
}
for (const beat of script)
  if (!parts[beat.id]) throw new Error(`The script has a beat "${beat.id}" with no timings yet. Run the voice step again.`)
export const total = at
/** True when there is a recorded voice; false when the timings were only estimated */
export const hasVoice = voice.real

function hit(id: string, word: string, nth: number) {
  const part = parts[id]
  if (!part) throw new Error(`There is no beat "${id}"`)
  const hits = part.words.filter((w) => w.w === word)
  const found = hits[nth] ?? hits.at(-1)
  if (!found)
    throw new Error(`"${word}" is not spoken in "${id}". Its words are: ${part.words.map((w) => w.w).join(' ')}`)
  return { part, found }
}
/**
 * The frame a spoken word starts, two frames early so type lands with the voice and not after it.
 * Words are lower case with punctuation removed ("it's" is "its"). `nth` picks a later use of the same word.
 */
export function cue(id: string, word: string, nth = 0) {
  const { part, found } = hit(id, word, nth)
  return part.say + f(found.start - part.start) - 2
}
/** The frame a spoken word ends */
export function after(id: string, word: string, nth = 0) {
  const { part, found } = hit(id, word, nth)
  return part.say + f(found.end - part.start)
}
/** A frame some seconds into a beat, for beats that follow the picture and not a word */
export const inside = (id: string, seconds: number) => parts[id].from + f(seconds)

/** How loud each layer is. The music steps back while the voice speaks; the effects do not. */
export const levels = { musicAlone: 0.42, musicUnderVoice: 0.18, sfx: 0.55 }
export function musicVolume(frame: number) {
  if (!hasVoice) return 1
  let speaking = 0
  for (const part of Object.values(parts)) {
    if (part.words.length === 0) continue
    const from = part.say
    const to = part.say + f(part.end - part.start)
    const ramp = Math.min(1, Math.max(0, (frame - from + 8) / 8), Math.max(0, (to + 12 - frame) / 12))
    speaking = Math.max(speaking, ramp)
  }
  return levels.musicAlone - (levels.musicAlone - levels.musicUnderVoice) * speaking
}
export const sfxVolume = hasVoice ? levels.sfx : 1

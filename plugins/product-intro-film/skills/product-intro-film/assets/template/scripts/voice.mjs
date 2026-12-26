// The narration: finding a voice, trying it, recording it, and the time of every word.
//
//   node scripts/voice.mjs --estimate                 no sound; timings guessed from the text (free)
//   node scripts/voice.mjs --voices                   the voices this key can use, with links to hear them (free)
//   node scripts/voice.mjs --models                   the speech models this key can use (free)
//   node scripts/voice.mjs --credits                  what is left this month (free)
//   node scripts/voice.mjs --audition <id>[,<id>...] [--line "one short line"]
//                                                     one line in each voice, into voice/auditions/ (costs a little)
//   node scripts/voice.mjs --record <id> [--speed 1.05] [--stability 0.5] [--model eleven_v4] [--name take-2]
//                                                     the whole script, kept in voice/, and put to use
//   node scripts/voice.mjs --use <take> [--speed 1.07]
//                                                     use a kept take again, faster or slower, pitch unchanged (free)
//
// Recording costs about one credit per character and a free plan has few, so: estimate first, build the
// whole film on the estimate, audition one line, and record once the script has stopped changing.
import { existsSync, readdirSync } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'
import { script } from '../src/script.ts'
import { at, ensure, ffmpeg, options, voiceKey } from './lib.mjs'
import { level } from './voice-level.mjs'

const API = 'https://api.elevenlabs.io'
const { opts } = options()
const clean = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
const round = (n) => Math.round(n * 1000) / 1000
const spoken = (beat) => (beat.say ?? beat.text).trim()

function key() {
  const k = voiceKey()
  if (!k)
    throw new Error(
      'No ElevenLabs key found. Put ELEVENLABS_API_KEY=... in a .env file next to or above the film folder (and make sure .env is git-ignored), or use --estimate.'
    )
  return k
}
async function api(pathname, init = {}) {
  const res = await fetch(API + pathname, { ...init, headers: { 'xi-api-key': key(), ...init.headers } })
  if (!res.ok) {
    const body = (await res.text()).slice(0, 500)
    const why = /detected_unusual_activity/.test(body)
      ? '\nElevenLabs has switched off free use for this key or network (it does this for VPNs and for several free accounts on one network). Only the account owner can fix that: turn the VPN off, or use a key from another account.'
      : /quota_exceeded/.test(body)
        ? '\nNot enough credits left for this. Use a kept take (--use), shorten the text, or wait for the monthly reset.'
        : /missing_permissions/.test(body)
          ? '\nThis key is not allowed to do that. The owner can switch the permission on for the key at elevenlabs.io.'
          : ''
    throw new Error(`ElevenLabs said ${res.status}: ${body}${why}`)
  }
  return res
}

// Timings without a voice ----------------------------------------------------------------------
/** A guess at how a calm narrator would time the script: about 2.5 words a second, with pauses at punctuation */
function estimate() {
  let t = 0
  return script.map((beat) => {
    const say = spoken(beat)
    if (!say) return { id: beat.id, text: '', start: round(t), end: round(t), words: [] }
    const start = t
    const words = say.split(/\s+/).map((raw) => {
      const w = { w: clean(raw), start: t, end: t + 0.075 + 0.047 * clean(raw).length }
      t = w.end + (/[.?!:;…]$/.test(raw) ? 0.36 : /[,—–]$/.test(raw) ? 0.2 : 0.03)
      return w
    })
    const end = words.at(-1).end + 0.12
    t = end + 0.3
    return { id: beat.id, text: beat.text, start, end, words: words.filter((w) => w.w) }
  })
}

// Speaking -------------------------------------------------------------------------------------
async function speak(voiceId, text, { model = 'eleven_v4', stability, speed } = {}) {
  const voice_settings = {}
  if (stability !== undefined) voice_settings.stability = Number(stability)
  if (speed !== undefined) voice_settings.speed = Number(speed)
  const res = await api(`/v1/text-to-speech/${voiceId}/with-timestamps?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text,
      model_id: model,
      ...(Object.keys(voice_settings).length && { voice_settings }),
    }),
  })
  const json = await res.json()
  return {
    audio: Buffer.from(json.audio_base64, 'base64'),
    alignment: json.alignment,
    cost: res.headers.get('character-cost') ?? res.headers.get('x-character-count') ?? '?',
  }
}

/** The whole script in one request, so the voice keeps one mood from the first line to the last */
async function record(voiceId) {
  const beats = script.filter((b) => spoken(b))
  const text = beats.map(spoken).join('\n\n')
  console.log(`Recording ${text.length} characters (about ${text.length} credits)...`)
  const { audio, alignment: a, cost } = await speak(voiceId, text, opts)
  if (a.characters.join('') !== text)
    throw new Error('The voice service returned different characters from the text that was sent, so the word timings cannot be trusted. Try again, or another model.')
  let pos = 0
  const timed = new Map()
  for (const beat of beats) {
    const part = spoken(beat)
    const words = []
    let word = null
    for (let i = pos; i < pos + part.length; i++) {
      if (/\s/.test(text[i])) {
        word = null
        continue
      }
      if (!word) {
        word = { w: '', start: a.character_start_times_seconds[i], end: 0 }
        words.push(word)
      }
      word.w += text[i]
      word.end = a.character_end_times_seconds[i]
    }
    pos += part.length + 2
    for (const w of words) w.w = clean(w.w)
    const said = words.filter((w) => w.w)
    timed.set(beat.id, { start: Math.max(0, said[0].start - 0.06), end: said.at(-1).end + 0.2, words: said })
  }
  // A cut between two beats may not reach into either one's words
  const order = beats.map((b) => timed.get(b.id))
  order.forEach((s, i) => {
    const next = order[i + 1]
    if (next && s.end > next.start) s.end = next.start = (s.words.at(-1).end + next.words[0].start) / 2
  })
  let last = 0
  const segments = script.map((beat) => {
    const t = timed.get(beat.id)
    if (!t) return { id: beat.id, text: '', start: last, end: last, words: [] }
    last = t.end
    return { id: beat.id, text: beat.text, ...t }
  })
  await ensure('voice')
  let name = opts.name
  for (let n = 1; !name; n++) if (!existsSync(at('voice', `take-${n}.json`))) name = `take-${n}`
  await writeFile(at('voice', `${name}.mp3`), audio)
  await writeFile(
    at('voice', `${name}.json`),
    JSON.stringify({ voiceId, model: opts.model ?? 'eleven_v4', speed: opts.speed, stability: opts.stability, text, segments }, null, 1)
  )
  console.log(`Kept as voice/${name}.mp3 (cost: ${cost} credits).`)
  return name
}

// Putting a take to use ------------------------------------------------------------------------
async function use(name, speed = 1) {
  const take = JSON.parse(await readFile(at('voice', `${name}.json`), 'utf8'))
  const wanted = script.filter((b) => spoken(b)).map(spoken).join('\n\n')
  if (take.text !== wanted)
    console.log('WARNING: the script has changed since this take was recorded. The film will say the old words; captions and cues may not match. Record again, or put the script back.')
  await ensure('public')
  ffmpeg(['-loglevel', 'error', '-y', '-i', at('voice', `${name}.mp3`), ...(speed === 1 ? [] : ['-af', `atempo=${speed}`]), '-ar', '48000', '-c:a', 'pcm_s16le', at('public', 'voice.wav')])
  const t = (n) => round(n / speed)
  const segments = take.segments.map((s) => ({
    ...s,
    start: t(s.start),
    end: t(s.end),
    words: s.words.map((w) => ({ w: w.w, start: t(w.start), end: t(w.end) })),
  }))
  await save({ real: true, voiceId: take.voiceId, take: name, speed, segments })
  await level()
  const { total, FPS } = await import('../src/timeline.ts')
  console.log(`Using voice/${name}.mp3${speed === 1 ? '' : ` at ${speed}x`}. The film now runs ${(total / FPS).toFixed(1)} seconds (${segments.at(-1).end.toFixed(1)} of them narration).`)
}
async function save(voice) {
  for (const s of voice.segments) {
    s.start = round(s.start)
    s.end = round(s.end)
    for (const w of s.words) Object.assign(w, { start: round(w.start), end: round(w.end) })
  }
  await writeFile(
    at('src', 'voice-data.ts'),
    `// Made by scripts/voice.mjs. Do not edit by hand.\n// biome-ignore-all format: generated data\n// prettier-ignore\nexport const voice: {\n  real: boolean\n  voiceId: string | null\n  take?: string\n  speed?: number\n  segments: { id: string; text: string; start: number; end: number; words: { w: string; start: number; end: number }[] }[]\n} = ${JSON.stringify(voice, null, 1)}\n`
  )
}

// Commands -------------------------------------------------------------------------------------
if (opts.estimate) {
  const segments = estimate()
  await save({ real: false, voiceId: null, segments })
  const words = segments.reduce((n, s) => n + s.words.length, 0)
  // The film is longer than the narration: every beat has picture before and after its words
  const { total, FPS } = await import('../src/timeline.ts')
  console.log(`Estimated: ${words} words in ${segments.length} beats. The film runs about ${(total / FPS).toFixed(0)} seconds (${segments.at(-1).end.toFixed(0)} of them narration).`)
} else if (opts.voices) {
  const { voices } = await (await api('/v1/voices')).json()
  const row = (v) => {
    const l = v.labels ?? {}
    return `${v.name}\n  id ${v.voice_id} | ${[l.gender, l.age, l.accent, l.descriptive ?? l.description, l.use_case].filter(Boolean).join(', ')} | ${v.category ?? ''}\n  ${(v.description ?? '').trim().slice(0, 220)}\n  hear it: ${v.preview_url ?? 'no preview'}`
  }
  console.log(voices.map(row).join('\n\n'))
  console.log(`\n${voices.length} voices. The previews are free to play: send two or three links to the person whose film this is.`)
} else if (opts.models) {
  const models = await (await api('/v1/models')).json()
  for (const m of models.filter((m) => m.can_do_text_to_speech))
    console.log(`${m.model_id}  ${m.name}  ${(m.description ?? '').slice(0, 110)}`)
} else if (opts.credits) {
  const s = await (await api('/v1/user/subscription')).json()
  const reset = s.next_character_count_reset_unix ? new Date(s.next_character_count_reset_unix * 1000).toISOString().slice(0, 10) : 'unknown'
  console.log(`Plan: ${s.tier}. Used ${s.character_count} of ${s.character_limit} credits; ${s.character_limit - s.character_count} left. Resets ${reset}.`)
  const need = script.map(spoken).filter(Boolean).join('\n\n').length
  console.log(`One full recording of the script as it stands needs about ${need}.`)
} else if (opts.audition) {
  // One line that carries the film's character: by default the close, where the product's name is said
  const line = typeof opts.line === 'string' ? opts.line : spoken(script.filter((b) => spoken(b)).at(-1))
  await ensure('voice', 'auditions')
  for (const id of String(opts.audition).split(',')) {
    const { audio, cost } = await speak(id.trim(), line, opts)
    const file = `voice/auditions/${id.trim()}.mp3`
    await writeFile(at(file), audio)
    console.log(`${file}  "${line}"  (cost: ${cost} credits)`)
  }
} else if (opts.record) {
  const name = await record(String(opts.record))
  // The speed setting was applied by the voice itself, so the take is used as it is
  await use(name, 1)
} else if (opts.use) {
  await use(String(opts.use), opts.speed ? Number(opts.speed) : 1)
} else {
  const takes = existsSync(at('voice')) ? readdirSync(at('voice')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)) : []
  const source = (await readFile(import.meta.filename, 'utf8')).split('\n')
  console.log(source.slice(0, source.findIndex((line) => !line.startsWith('//'))).join('\n').replace(/^\/\/ ?/gm, ''))
  console.log(`\nKept takes: ${takes.join(', ') || 'none yet'}`)
}

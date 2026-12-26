// Checks the finished film by measurement, because the one who built it may not be able to hear it.
//   node scripts/check.mjs            every finished file in out/
// It answers: does each spoken line start where the picture expects it, is the voice clearly above the
// music, is the loudness right for a feed, and is the file the size, length and format it should be.
// It cannot tell whether the voice SOUNDS right. Only a person can.
import { existsSync } from 'node:fs'
import { film, formats } from '../src/script.ts'
import { FPS, hasVoice, parts, total } from '../src/timeline.ts'
import { at, decode, loudness, probe } from './lib.mjs'

const HOP = 480 // 10 ms at 48 kHz
const envelope = (x) => {
  const e = new Float32Array(Math.floor(x.length / HOP))
  for (let i = 0; i < e.length; i++) {
    let s = 0
    for (let j = 0; j < HOP; j++) s += x[i * HOP + j] ** 2
    e[i] = Math.sqrt(s / HOP)
  }
  return e
}
const db = (v) => 20 * Math.log10(v + 1e-9)
const problems = []
const voice = hasVoice && existsSync(at('public', 'voice-level.wav')) ? envelope(decode(at('public', 'voice-level.wav'))) : null

for (const [id, format] of Object.entries(formats)) {
  const file = at('out', `${film.slug}${format.file}.mp4`)
  if (!existsSync(file)) {
    console.log(`${id}: not rendered yet`)
    continue
  }
  const info = probe(file)
  const loud = loudness(file)
  console.log(`\n${id}: ${info.seconds.toFixed(2)} s, ${loud.lufs} LUFS, peak ${loud.peak} dB`)
  for (const s of info.streams) console.log(`  ${s.replace(/\s+/g, ' ').slice(0, 150)}`)
  const video = info.streams.find((s) => s.includes('Video')) ?? ''
  if (!video.includes(`${format.width}x${format.height}`)) problems.push(`${id}: the picture is not ${format.width}x${format.height}`)
  if (!/yuv420p\(.*bt709/.test(video)) problems.push(`${id}: the color format is not yuv420p bt709, so brand colors may shift on some players`)
  if (Math.abs(info.seconds - total / FPS) > 0.2) problems.push(`${id}: the file is ${info.seconds.toFixed(1)} s but the timeline is ${(total / FPS).toFixed(1)} s. Render again.`)
  if (loud.lufs < -17.5 || loud.lufs > -14.5) problems.push(`${id}: loudness ${loud.lufs} LUFS is outside -17.5 to -14.5`)
  if (loud.peak > -1) problems.push(`${id}: peak ${loud.peak} dB is above -1`)
  if (!voice) continue

  const mix = envelope(decode(file))
  const speaking = []
  const pauses = []
  for (const p of Object.values(parts)) {
    if (p.words.length === 0) continue
    const v0 = Math.round(p.start * 100)
    const n = Math.round((p.end - p.start) * 100)
    const f0 = Math.round((p.say / FPS) * 100)
    // Slide the recorded line against the film's sound and find where it fits best
    let best = { match: -1, lag: 0 }
    for (let lag = -40; lag <= 40; lag++) {
      let ab = 0
      let aa = 0
      let bb = 0
      for (let i = 0; i < n; i++) {
        const a = voice[v0 + i] ?? 0
        const b = mix[f0 + lag + i] ?? 0
        ab += a * b
        aa += a * a
        bb += b * b
      }
      const match = ab / Math.sqrt(aa * bb + 1e-12)
      if (match > best.match) best = { match, lag }
    }
    let sum = 0
    for (let i = 0; i < n; i++) sum += (mix[f0 + i] ?? 0) ** 2
    speaking.push(db(Math.sqrt(sum / n)))
    const late = best.lag * 10
    console.log(`  ${p.id.padEnd(14)} voice at ${(p.say / FPS).toFixed(2)} s  off by ${String(late).padStart(4)} ms  match ${best.match.toFixed(2)}`)
    if (Math.abs(late) > 70) problems.push(`${id}: the line "${p.id}" is ${late} ms away from where the picture expects it`)
    if (best.match < 0.8) problems.push(`${id}: the line "${p.id}" is hard to find in the mix (match ${best.match.toFixed(2)}): something is as loud as the voice there`)
  }
  // What is left in the gaps between lines is music and effects
  const list = Object.values(parts).filter((p) => p.words.length)
  for (let i = 0; i < list.length - 1; i++) {
    const a = Math.round((list[i].say / FPS + list[i].end - list[i].start) * 100) + 15
    const b = Math.round((list[i + 1].say / FPS) * 100) - 5
    if (b - a < 25) continue
    let sum = 0
    for (let j = a; j < b; j++) sum += (mix[j] ?? 0) ** 2
    pauses.push(db(Math.sqrt(sum / (b - a))))
  }
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length
  if (pauses.length) {
    const gap = mean(speaking) - mean(pauses)
    console.log(`  while speaking ${mean(speaking).toFixed(1)} dB, in the pauses ${mean(pauses).toFixed(1)} dB: the pauses are ${gap.toFixed(1)} dB quieter`)
    // In the pauses the music is at its loudest. If it still is not below the speech, it drowns the voice.
    if (gap < 3) problems.push(`${id}: music and effects in the pauses are as loud as the speech. Lower "levels" in src/timeline.ts.`)
    if (gap > 14) problems.push(`${id}: the film goes nearly silent between lines. Raise levels.musicAlone in src/timeline.ts.`)
  }
}
if (!hasVoice) console.log('\nNo recorded voice: this film is music, effects and words on screen only.')
console.log(problems.length ? `\nPROBLEMS\n- ${problems.join('\n- ')}` : '\nNo problems found by measurement. A person still has to listen to it once.')
process.exit(problems.length ? 1 : 0)

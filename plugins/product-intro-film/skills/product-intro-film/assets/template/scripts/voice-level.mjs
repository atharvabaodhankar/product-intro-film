// Evens out the narration: raises it to a set loudness and holds back its few loud peaks, so the finished
// film can be loud enough for a feed without the voice being squashed at the last step.
//   node scripts/voice-level.mjs        reads public/voice.wav, writes public/voice-level.wav
import { at, decode, limit, loudness, writeWav } from './lib.mjs'

const TARGET = -18 // LUFS, of the voice on its own
const CEILING = 10 ** (-3.5 / 20)

export async function level() {
  const input = at('public', 'voice.wav')
  const output = at('public', 'voice-level.wav')
  const pcm = decode(input)
  const before = loudness(input)
  const pass = (gainDb) => limit([pcm.map((v) => v * 10 ** (gainDb / 20))], CEILING)
  // Holding peaks back costs a little loudness, so measure and correct once
  let gainDb = TARGET - before.lufs
  await writeWav(output, pass(gainDb).out)
  gainDb += TARGET - loudness(output).lufs
  const result = pass(gainDb)
  await writeWav(output, result.out)
  const after = loudness(output)
  console.log(
    `Voice levelled: ${before.lufs} LUFS (peak ${before.peak}) -> ${after.lufs} LUFS (peak ${after.peak}).`,
    `Peaks held back for ${(result.active * 100).toFixed(1)}% of the time, by at most ${(-20 * Math.log10(result.deepest)).toFixed(1)} dB.`
  )
  // A voice that needs this much holding back was recorded with wild peaks; it will sound squashed
  if (result.active > 0.2) console.log('  That is a lot. Lower TARGET in this script by 1 or 2, or try a calmer take.')
}

if (import.meta.filename === process.argv[1]) await level()

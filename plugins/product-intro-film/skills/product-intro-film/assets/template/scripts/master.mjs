// Brings a render to the loudness feeds expect (-16 LUFS, peaks under -1.5 dB) without touching the picture.
// It turns the whole film up or down by ONE fixed amount, so the balance between voice and music stays
// exactly as mixed, and holds back only the peaks that would go over. (ffmpeg's loudnorm on its own rides
// the volume up in every pause, which is why it is used here only to measure.)
//   node scripts/master.mjs out/raw.mp4 out/final.mp4
import { rm } from 'node:fs/promises'
import path from 'node:path'
import { decodeChannels, ffmpeg, limit, loudness, writeWav } from './lib.mjs'

const LOUDNESS = -16
const CEILING = 10 ** (-2 / 20) // sample peak; encoding to AAC then lands the true peak near -1.5

export async function master(input, output) {
  const before = loudness(input)
  const sound = decodeChannels(input, 2)
  const wav = `${output}.wav`
  const pass = (gainDb) => limit(sound.map((ch) => ch.map((v) => v * 10 ** (gainDb / 20))), CEILING)
  let gainDb = LOUDNESS - before.lufs
  await writeWav(wav, pass(gainDb).out)
  gainDb += LOUDNESS - loudness(wav).lufs
  const result = pass(gainDb)
  await writeWav(wav, result.out)
  ffmpeg(['-loglevel', 'error', '-y', '-i', input, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', output])
  await rm(wav, { force: true })
  const after = loudness(output)
  console.log(
    `${path.basename(output)}: ${before.lufs} LUFS, peak ${before.peak} dB -> ${after.lufs} LUFS, peak ${after.peak} dB`,
    `(turned ${gainDb >= 0 ? 'up' : 'down'} ${Math.abs(gainDb).toFixed(1)} dB; peaks held back ${(result.active * 100).toFixed(1)}% of the time, at most ${(-20 * Math.log10(result.deepest)).toFixed(1)} dB)`
  )
  if (result.active > 0.12)
    console.log('  The peaks are being held back a lot, which dulls the sound. Find what is peaking (often the kick or one effect) and turn it down in scripts/audio.mjs.')
  return after
}

if (import.meta.filename === process.argv[1]) await master(...process.argv.slice(2).map((p) => path.resolve(p)))

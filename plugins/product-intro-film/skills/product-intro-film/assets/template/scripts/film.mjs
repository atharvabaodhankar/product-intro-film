// Makes everything in out/ from the current script, timings, scenes and score.
//   node scripts/film.mjs               every format in src/script.ts, full quality
//   node scripts/film.mjs Wide          only that format
//   node scripts/film.mjs --draft       half size and fast, for a first look (never deliver a draft)
import { existsSync } from 'node:fs'
import { rm } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { bundle } from '@remotion/bundler'
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer'
import { film, formats } from '../src/script.ts'
import { cue, hasVoice, parts, total, FPS } from '../src/timeline.ts'
import { at, ensure, options, probe } from './lib.mjs'
import { master } from './master.mjs'

const { opts, rest } = options()
const node = (script, ...args) => execFileSync(process.execPath, [at('scripts', script), ...args], { stdio: 'inherit' })
const wanted = rest.length ? rest : Object.keys(formats)

console.log(`${(total / FPS).toFixed(1)} seconds, ${Object.keys(parts).length} beats, ${hasVoice ? 'recorded voice' : 'NO VOICE (estimated timings)'}`)
await ensure('out')
node('audio.mjs')
if (hasVoice) {
  if (!existsSync(at('public', 'voice.wav'))) throw new Error('The timings are from a recording, but public/voice.wav is missing. Run: node scripts/voice.mjs --use <take>')
  node('voice-level.mjs')
}
const serveUrl = await bundle({ entryPoint: at('src', 'index.ts') })
for (const id of wanted) {
  const format = formats[id]
  if (!format) throw new Error(`There is no format "${id}". The script lists: ${Object.keys(formats).join(', ')}`)
  const raw = at('out', `raw-${id}.mp4`)
  const final = at('out', `${film.slug}${format.file}${opts.draft ? '-draft' : ''}.mp4`)
  const composition = await selectComposition({ serveUrl, id })
  await renderMedia({
    composition,
    serveUrl,
    codec: 'h264',
    // PNG frames and these color settings keep flat brand colors exact; JPEG frames shift them
    ...(opts.draft
      ? { crf: 26, imageFormat: 'jpeg', scale: 0.5 }
      : { crf: 16, imageFormat: 'png', pixelFormat: 'yuv420p', colorSpace: 'bt709' }),
    audioBitrate: '192k',
    outputLocation: raw,
    logLevel: 'warn',
  })
  await master(raw, final)
  await rm(raw, { force: true })
  const info = probe(final)
  console.log(`  ${info.seconds.toFixed(1)} s | ${info.streams.join(' | ').replace(/\s+/g, ' ').slice(0, 220)}`)
  if (!opts.draft) {
    // A cover image in each format, so the cover matches the file that is posted
    const t = film.thumbnail
    await renderStill({
      composition,
      serveUrl,
      frame: Math.min(total - 1, cue(t.beat, t.word) + (t.plus ?? 0)),
      output: at('out', `thumbnail${format.file}.png`),
      logLevel: 'warn',
    })
  }
}
// Captions are the narration in writing. With no narration the words are already on screen.
if (hasVoice) node('captions.mjs')
else console.log('No captions file: there is no narration, and the headlines on screen carry the story.')

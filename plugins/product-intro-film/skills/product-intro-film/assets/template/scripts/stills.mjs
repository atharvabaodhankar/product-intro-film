// Renders single frames and joins them into contact sheets in out/stills/, for looking at the film
// without playing it. This is how the picture gets reviewed: read the sheets, fix, render them again.
//
//   node scripts/stills.mjs --beats                    no rendering: the frames of every beat (from, voice, to)
//   node scripts/stills.mjs Wide --cues                three frames per beat: after the voice starts, middle, end
//   node scripts/stills.mjs Wide --wipes               the start of every beat, four frames each: the scene changes
//   node scripts/stills.mjs Wide --every 45            the whole film, one frame every 45
//   node scripts/stills.mjs Tall --around 512,940      14 frames in a row around each frame, to study a move
//   node scripts/stills.mjs Wide --full 512            one frame at full size (add --crop left,top,width,height)
//   node scripts/stills.mjs Wide hook=0,20,40,60 close=1800,1850     named sheets of chosen frames
//
// One run can make many sheets. Do not start two runs at once: they share a cache and corrupt it.
// Sheets show frames small. Wide frames are shrunk three times and tall ones less than two, so the same
// text looks smaller on a wide sheet than on a tall one: judge sizes with --full, not from a sheet.
import { mkdir, rm } from 'node:fs/promises'
import path from 'node:path'
import { bundle } from '@remotion/bundler'
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer'
import sharp from 'sharp'
import { FPS, parts, total } from '../src/timeline.ts'
import { at, options } from './lib.mjs'

const { opts, rest } = options()
if (opts.beats) {
  console.log('beat            from   voice      to   seconds')
  for (const p of Object.values(parts))
    console.log(`${p.id.padEnd(14)} ${String(p.from).padStart(5)} ${String(p.words.length ? p.say : '-').padStart(7)} ${String(p.to).padStart(7)}   ${((p.to - p.from) / FPS).toFixed(1)}`)
  console.log(`${'film'.padEnd(14)} ${'0'.padStart(5)} ${''.padStart(7)} ${String(total).padStart(7)}   ${(total / FPS).toFixed(1)}`)
  process.exit(0)
}
const [id = 'Wide', ...named] = rest
const PER_SHEET = 12
const inFilm = (f) => f >= 0 && f < total
const sheets = named.map((spec) => {
  const [name, list] = spec.split('=')
  return { name: `${id}-${name}`, frames: list.split(',').map(Number) }
})
const chunked = (name, frames) => {
  for (let i = 0; i < frames.length; i += PER_SHEET)
    sheets.push({ name: `${name}-${String(i / PER_SHEET + 1).padStart(2, '0')}`, frames: frames.slice(i, i + PER_SHEET) })
}
if (opts.every) {
  const frames = []
  for (let f = 0; f < total; f += Number(opts.every)) frames.push(f)
  chunked(`${id}-every`, [...frames, total - 1])
}
if (opts.cues) {
  const frames = []
  for (const p of Object.values(parts)) frames.push(p.say + 18, Math.round((p.say + p.to) / 2), p.to - 2)
  chunked(`${id}-cues`, [0, ...frames.filter(inFilm)])
}
if (opts.wipes) {
  // A beat that starts a new scene shows its transition here. A beat inside a scene shows one headline
  // leaving and the next arriving, which can look like a defect on a still and is not.
  const frames = []
  for (const p of Object.values(parts)) frames.push(p.from + 3, p.from + 9, p.from + 15, p.from + 24)
  chunked(`${id}-wipes`, frames.filter(inFilm))
}
if (opts.around)
  for (const mid of String(opts.around).split(',').map(Number))
    sheets.push({
      name: `${id}-around-${mid}`,
      frames: Array.from({ length: 14 }, (_, i) => mid - 4 + i * Number(opts.step ?? 2)).filter(inFilm),
    })
const full = opts.full === undefined ? [] : String(opts.full).split(',').map(Number)
if (!sheets.length && !full.length) throw new Error('Nothing to render. Give --cues, --wipes, --every, --around, --full or name=frame,frame.')

const serveUrl = await bundle({ entryPoint: at('src', 'index.ts') })
const composition = await selectComposition({ serveUrl, id })
const browser = await openBrowser('chrome')
const shared = { composition, serveUrl, puppeteerInstance: browser, logLevel: 'error' }
await mkdir(at('out', 'stills'), { recursive: true })

for (const frame of full) {
  const output = at('out', 'stills', `${id}-full-${frame}.png`)
  await renderStill({ ...shared, frame, output, imageFormat: 'png' })
  if (opts.crop) {
    const [left, top, width, height] = String(opts.crop).split(',').map(Number)
    const cropped = await sharp(output).extract({ left, top, width, height }).png().toBuffer()
    await sharp(cropped).toFile(output)
  }
  console.log(path.relative(process.cwd(), output))
}

// Small enough to read a sheet in one look
const scale = 640 / composition.width
const jobs = []
for (const s of sheets) {
  const dir = at('out', 'stills', s.name)
  await rm(dir, { recursive: true, force: true })
  await mkdir(dir, { recursive: true })
  s.files = s.frames.map((frame, i) => {
    const output = path.join(dir, `${String(i).padStart(3, '0')}-f${frame}.jpg`)
    jobs.push({ frame, output })
    return output
  })
}
const worker = async () => {
  for (let job = jobs.shift(); job; job = jobs.shift())
    await renderStill({ ...shared, ...job, imageFormat: 'jpeg', jpegQuality: 88, scale })
}
await Promise.all(Array.from({ length: 4 }, worker))
await browser.close({ silent: true })

const cols = composition.width > composition.height ? 3 : 4
for (const s of sheets) {
  const meta = await sharp(s.files[0]).metadata()
  const pad = 6
  const rows = Math.ceil(s.files.length / cols)
  const out = at('out', 'stills', `${s.name}.jpg`)
  await sharp({
    create: { width: cols * (meta.width + pad) - pad, height: rows * (meta.height + pad) - pad, channels: 3, background: '#000' },
  })
    .composite(s.files.map((input, i) => ({ input, left: (i % cols) * (meta.width + pad), top: Math.floor(i / cols) * (meta.height + pad) })))
    .jpeg({ quality: 86 })
    .toFile(out)
  // Frames run left to right, top to bottom, in this order
  console.log(`${path.relative(process.cwd(), out)}  frames ${s.frames.join(', ')}`)
}

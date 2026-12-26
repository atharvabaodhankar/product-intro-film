// Shared by the scripts: paths, ffmpeg, sound files, loudness, and the voice key.
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

// A failed script says what went wrong in one plain message. Set DEBUG=1 to see where.
for (const event of ['uncaughtException', 'unhandledRejection'])
  process.on(event, (error) => {
    console.error(process.env.DEBUG ? error : `\nStopped: ${error?.message ?? error}`)
    process.exit(1)
  })

/** The film's folder, whatever folder the script was started from */
export const root = path.resolve(import.meta.dirname, '..')
export const at = (...p) => path.join(root, ...p)
export const ensure = (...p) => mkdir(at(...p), { recursive: true })

// ffmpeg ---------------------------------------------------------------------------------------
// Remotion ships a small ffmpeg, so nothing has to be installed. It has few filters (no EQ, no
// compressor, no tile): what is used here is loudnorm, atempo, volume and aresample. Anything else is
// done on the samples in Node. Set FFMPEG to use another ffmpeg.
let found
export function ffmpegPath() {
  if (found) return found
  if (process.env.FFMPEG) return (found = process.env.FFMPEG)
  const name = process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg'
  for (let dir = root; ; dir = path.dirname(dir)) {
    const scope = path.join(dir, 'node_modules', '@remotion')
    for (const pkg of existsSync(scope) ? readdirSync(scope) : []) {
      const bin = path.join(scope, pkg, name)
      if (pkg.startsWith('compositor-') && existsSync(bin)) return (found = bin)
    }
    if (dir === path.dirname(dir)) break
  }
  throw new Error('No ffmpeg found. Run "npm install" in the film folder first, or set FFMPEG to an ffmpeg program.')
}
/** Runs ffmpeg and returns { stdout (bytes), stderr (text) }. Throws with ffmpeg's own words when it fails. */
export function ffmpeg(args) {
  const bin = ffmpegPath()
  const dir = path.dirname(bin)
  const lib = (name) => [dir, process.env[name]].filter(Boolean).join(path.delimiter)
  const run = spawnSync(bin, ['-hide_banner', ...args], {
    maxBuffer: 1 << 30,
    env: { ...process.env, LD_LIBRARY_PATH: lib('LD_LIBRARY_PATH'), DYLD_LIBRARY_PATH: lib('DYLD_LIBRARY_PATH') },
  })
  const stderr = run.stderr?.toString() ?? ''
  if (run.error) throw run.error
  if (run.status !== 0) throw new Error(`ffmpeg failed:\n${stderr.split('\n').slice(-8).join('\n')}`)
  return { stdout: run.stdout, stderr }
}

/** Integrated loudness (LUFS) and true peak (dB) of any sound or video file */
export function loudness(file) {
  const { stderr } = ffmpeg(['-i', file, '-vn', '-af', 'loudnorm=print_format=json', '-f', 'null', '-'])
  const m = JSON.parse(stderr.slice(stderr.lastIndexOf('{'), stderr.lastIndexOf('}') + 1))
  return { lufs: Number(m.input_i), peak: Number(m.input_tp) }
}
/** Length in seconds and the stream lines of a file, as ffmpeg reports them */
export function probe(file) {
  const run = spawnSync(ffmpegPath(), ['-hide_banner', '-i', file])
  const text = run.stderr.toString()
  const d = /Duration: (\d+):(\d+):([\d.]+)/.exec(text)
  return {
    seconds: d ? Number(d[1]) * 3600 + Number(d[2]) * 60 + Number(d[3]) : 0,
    streams: text.split('\n').filter((line) => line.includes('Stream #')).map((line) => line.trim()),
  }
}
/** The sound of any file as samples between -1 and 1: one Float32Array per channel */
export function decodeChannels(file, channels = 2, rate = 48000) {
  const { stdout } = ffmpeg(['-loglevel', 'error', '-i', file, '-vn', '-ac', String(channels), '-ar', String(rate), '-c:a', 'pcm_s16le', '-f', 'wav', '-'])
  const body = Buffer.from(stdout.subarray(stdout.indexOf('data') + 8))
  const pcm = new Int16Array(body.buffer, body.byteOffset, Math.floor(body.length / 2))
  const n = Math.floor(pcm.length / channels)
  return Array.from({ length: channels }, (_, c) => Float32Array.from({ length: n }, (_, i) => pcm[i * channels + c] / 32768))
}
/** The sound of any file as one channel */
export const decode = (file, rate = 48000) => decodeChannels(file, 1, rate)[0]

/**
 * Holds peaks under a ceiling without changing anything else (a look-ahead limiter). All channels are turned
 * down together, so the stereo picture does not move. Returns the new channels, the share of time it was
 * working by more than 1 dB, and the most it ever turned down (as a gain below 1).
 */
export function limit(channels, ceiling, rate = 48000) {
  const N = channels[0].length
  // The gain each moment would need to stay under the ceiling
  const need = new Float32Array(N)
  for (let i = 0; i < N; i++) {
    let top = 0
    for (const ch of channels) top = Math.max(top, Math.abs(ch[i]))
    need[i] = Math.min(1, ceiling / (top + 1e-9))
  }
  // Look 5 ms ahead so the gain is already down when a peak arrives, then let go over about 80 ms
  const L = Math.round(rate * 0.005)
  const ahead = new Float32Array(N)
  const queue = []
  for (let i = N - 1, head = 0; i >= 0; i--) {
    while (queue.length > head && need[queue.at(-1)] >= need[i]) queue.pop()
    queue.push(i)
    while (queue[head] > i + L) head++
    ahead[i] = need[queue[head]]
    if (head > 4096) {
      queue.splice(0, head)
      head = 0
    }
  }
  const release = 1 - Math.exp(-1 / (rate * 0.08))
  const held = new Float32Array(N)
  let g = 1
  for (let i = 0; i < N; i++) {
    g = Math.min(ahead[i], g + (1 - g) * release)
    held[i] = g
  }
  // Smooth the steps so the gain change itself cannot click
  const out = channels.map(() => new Float32Array(N))
  let sum = 0
  let active = 0
  let deepest = 1
  for (let i = 0; i < N + L; i++) {
    sum += i < N ? held[i] : 1
    if (i >= L) sum -= held[i - L]
    const n = i - L + 1
    if (n < 0 || n >= N) continue
    const smooth = Math.min(sum / L, held[n])
    channels.forEach((ch, c) => {
      out[c][n] = ch[n] * smooth
    })
    if (smooth < 0.89) active++
    deepest = Math.min(deepest, smooth)
  }
  return { out, active: active / N, deepest }
}
/** Writes 16-bit WAV. `channels` is one Float32Array per channel. */
export async function writeWav(file, channels, rate = 48000) {
  const n = channels[0].length
  const c = channels.length
  const wav = Buffer.alloc(44 + n * c * 2)
  wav.write('RIFF', 0)
  wav.writeUInt32LE(36 + n * c * 2, 4)
  wav.write('WAVEfmt ', 8)
  wav.writeUInt32LE(16, 16)
  wav.writeUInt16LE(1, 20)
  wav.writeUInt16LE(c, 22)
  wav.writeUInt32LE(rate, 24)
  wav.writeUInt32LE(rate * c * 2, 28)
  wav.writeUInt16LE(c * 2, 32)
  wav.writeUInt16LE(16, 34)
  wav.write('data', 36)
  wav.writeUInt32LE(n * c * 2, 40)
  for (let i = 0; i < n; i++)
    for (let k = 0; k < c; k++)
      wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, channels[k][i])) * 32767), 44 + (i * c + k) * 2)
  await writeFile(file, wav)
}

// The voice key --------------------------------------------------------------------------------
/**
 * The ElevenLabs key: from the environment, or from a .env file here or up to three folders above.
 * It is only ever sent to api.elevenlabs.io. Never print it and never write it into the film folder.
 */
export function voiceKey() {
  const names = ['ELEVENLABS_API_KEY', 'ELEVENLABS_KEY', 'ELEVEN_API_KEY', 'XI_API_KEY']
  for (const name of names) if (process.env[name]) return process.env[name].trim()
  let dir = root
  for (let up = 0; up < 4; up++, dir = path.dirname(dir)) {
    for (const file of ['.env.local', '.env']) {
      const full = path.join(dir, file)
      if (!existsSync(full)) continue
      const text = readFileSync(full, 'utf8')
      for (const name of names) {
        const value = new RegExp(`^\\s*(?:export\\s+)?${name}\\s*=\\s*(.*)$`, 'm').exec(text)?.[1]
        if (value) return value.trim().replace(/^["']|["']$/g, '')
      }
    }
  }
  return null
}

/** Reads "--name value" and "--flag" from the command line; everything else is a plain argument */
export function options(argv = process.argv.slice(2)) {
  const opts = {}
  const rest = []
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) rest.push(argv[i])
    else if (argv[i + 1] === undefined || argv[i + 1].startsWith('--')) opts[argv[i].slice(2)] = true
    else opts[argv[i].slice(2)] = argv[++i]
  }
  return { opts, rest }
}

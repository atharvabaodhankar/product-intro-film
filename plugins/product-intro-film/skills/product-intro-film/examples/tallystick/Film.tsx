import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion'
import { Api } from './scenes/Api'
import { Close } from './scenes/Close'
import { Homework } from './scenes/Homework'
import { Hook } from './scenes/Hook'
import { Reveal } from './scenes/Reveal'
import { Story } from './scenes/Story'
import { FPS, hasVoice, musicVolume, parts, sfxVolume } from './timeline'

// A scene stays on screen a little into the next one, so a wipe has something to cover
const OVERLAP = 26

export function Film() {
  const frame = useCurrentFrame()
  const on = (from: string, to = from) => frame >= parts[from].from && frame < parts[to].to + OVERLAP
  return (
    <AbsoluteFill style={{ background: '#bfe8ff' }}>
      {on('hook') && <Hook />}
      {on('homework') && <Homework />}
      {frame < parts.freeze.from && on('not', 'reveal') && <Reveal />}
      {on('freeze', 'melt') && <Story />}
      {on('api') && <Api />}
      {on('close') && <Close />}
      <Audio src={staticFile('music.wav')} volume={(f) => musicVolume(f)} />
      <Audio src={staticFile('sfx.wav')} volume={sfxVolume} />
      {hasVoice &&
        Object.values(parts).map((part) => (
          <Sequence
            key={part.id}
            from={part.say}
            durationInFrames={Math.ceil((part.end - part.start) * FPS)}
            layout="none"
          >
            <Audio src={staticFile('voice-level.wav')} trimBefore={Math.round(part.start * FPS)} />
          </Sequence>
        ))}
    </AbsoluteFill>
  )
}

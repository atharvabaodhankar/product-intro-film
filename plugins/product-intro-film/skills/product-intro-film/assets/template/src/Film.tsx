import type { ReactElement } from 'react'
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion'
import { C } from './brand'
import { Close } from './scenes/Close'
import { Opening } from './scenes/Opening'
import { FPS, hasVoice, musicVolume, parts, sfxVolume, WIPE } from './timeline'

/** Each scene, with the first and last beat it covers. One scene may run across several beats. */
const scenes: { from: string; to?: string; Scene: () => ReactElement }[] = [
  { from: 'problem', to: 'show', Scene: Opening },
  { from: 'close', Scene: Close },
]

// A scene stays on screen a little into the next one, so the next scene's wipe has something to cover.
// A transition longer than WIPE would show the bare ground behind it: change WIPE, not this.
const OVERLAP = WIPE + 4

export function Film() {
  const frame = useCurrentFrame()
  return (
    <AbsoluteFill style={{ background: C.ground }}>
      {scenes.map(({ from, to = from, Scene }) =>
        frame >= parts[from].from && frame < parts[to].to + OVERLAP ? <Scene key={from} /> : null
      )}
      <Audio src={staticFile('music.wav')} volume={(f) => musicVolume(f)} />
      <Audio src={staticFile('sfx.wav')} volume={sfxVolume} />
      {hasVoice &&
        Object.values(parts)
          .filter((part) => part.words.length > 0)
          .map((part) => (
            // One piece of the recording per beat, so the picture can hold between beats without stretching the voice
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

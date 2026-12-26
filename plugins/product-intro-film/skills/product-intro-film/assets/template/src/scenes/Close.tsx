import { AbsoluteFill, useCurrentFrame } from 'remotion'
import { C, display, sans } from '../brand'
import { pop, Rise } from '../motion'
import { Letters, Pill, useStage, Wipe } from '../parts'
import { after, cue, parts } from '../timeline'

/** PLACEHOLDER SCENE. The name, the promise in one line, and where to find it. Held long enough to read twice. */
export function Close() {
  const frame = useCurrentFrame()
  const { H, tall } = useStage()
  const t = parts.close
  return (
    <AbsoluteFill>
      <Wipe frame={frame} at={t.from} color={C.accent} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: H * (tall ? 0.3 : 0.24) }}>
        <Letters
          frame={frame}
          at={cue('close', 'your')}
          text="Your Product"
          style={{ fontFamily: display, fontSize: tall ? 150 : 240, color: C.onAccent }}
        />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: H * (tall ? 0.5 : 0.6) }}>
        <Rise
          frame={frame}
          lines={['One line that says it all.']}
          at={cue('close', 'one')}
          style={{ fontFamily: sans, fontWeight: 700, fontSize: tall ? 56 : 60, color: C.onAccent }}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: H * (tall ? 0.64 : 0.76),
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <Pill
          bg={C.onAccent}
          color={C.ink}
          size={tall ? 40 : 44}
          style={{ transform: `scale(${pop(frame, after('close', 'all') + 8)})` }}
        >
          yourproduct.com
        </Pill>
      </div>
    </AbsoluteFill>
  )
}

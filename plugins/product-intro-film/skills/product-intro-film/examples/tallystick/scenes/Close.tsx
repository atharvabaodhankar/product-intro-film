import { AbsoluteFill, useCurrentFrame } from 'remotion'
import { C, display, sans } from '../brand'
import { Rise, S, sp } from '../motion'
import { Drip, Pill, useStage } from '../parts'
import { after, cue, parts } from '../timeline'

/** The name, the promise and where to find it. */
export function Close() {
  const frame = useCurrentFrame()
  const { H, tall } = useStage()
  const t = parts.close
  const nameAt = cue('close', 'tallystick')
  return (
    <AbsoluteFill>
      <Drip frame={frame} at={t.from} color={C.cherry} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: H * (tall ? 0.3 : 0.2),
          textAlign: 'center',
          fontFamily: display,
          fontSize: tall ? 196 : 330,
          lineHeight: 1.1,
          color: '#fff',
          whiteSpace: 'pre',
        }}
      >
        {[...'Tallystick'].map((letter, i) => {
          const p = sp(frame, nameAt + i * 1.5, S.bouncy)
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                overflow: 'hidden',
                verticalAlign: 'top',
                padding: '0.05em 0 0.25em',
                margin: '-0.05em 0 -0.25em',
              }}
            >
              <span
                style={{
                  display: 'inline-block',
                  transform: `translateY(${frame < nameAt ? 130 : (1 - p) * 130}%)`,
                }}
              >
                {letter}
              </span>
            </span>
          )
        })}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: H * (tall ? 0.52 : 0.62) }}>
        <Rise
          frame={frame}
          lines={
            tall
              ? ['Blockchain proof,', 'without the blockchain part.']
              : ['Blockchain proof, without the blockchain part.']
          }
          at={cue('close', 'blockchain')}
          style={{
            fontFamily: sans,
            fontWeight: 700,
            fontSize: tall ? 56 : 60,
            color: '#fff',
            letterSpacing: '-0.01em',
          }}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: H * (tall ? 0.68 : 0.78),
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <Pill
          bg="#fff"
          size={tall ? 40 : 44}
          style={{ transform: `scale(${sp(frame, after('close', 'part') + 8, S.bouncy)})` }}
        >
          tallystick.baodhankar.com
        </Pill>
      </div>
    </AbsoluteFill>
  )
}

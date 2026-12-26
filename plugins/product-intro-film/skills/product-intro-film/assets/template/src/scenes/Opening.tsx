import { AbsoluteFill, useCurrentFrame } from 'remotion'
import { C, corner, display, sans } from '../brand'
import { mix, Rise, S, sp } from '../motion'
import { useStage } from '../parts'
import { cue, parts } from '../timeline'

/**
 * PLACEHOLDER SCENE, to be replaced whole. It is here to show four habits in a few lines:
 * time taken from spoken words with cue(); one object carried across two beats instead of a cut;
 * a headline that leaves before the next arrives; and a layout computed for both formats.
 */
export function Opening() {
  const frame = useCurrentFrame()
  const { W, H, tall } = useStage()
  const t = parts.problem
  // Already in place on the very first frame: feeds show frame 0 as the still before anyone presses play
  const enter = sp(frame + 30, t.from, S.smooth)
  // The same square becomes the product when it is named
  const named = sp(frame, cue('show', 'product'), S.snappy)
  const side = (tall ? 0.46 : 0.26) * W * mix(1, 0.8, named)
  const size = tall ? 92 : 100
  return (
    <AbsoluteFill style={{ background: C.ground }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: H * (tall ? 0.12 : 0.1) }}>
        <Rise
          frame={frame}
          lines={tall ? ['Every team has', 'this problem.'] : ['Every team has this problem.']}
          at={cue('problem', 'every')}
          out={cue('show', 'this') - 12}
          style={{ fontFamily: display, fontSize: size, color: C.ink }}
        />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: H * (tall ? 0.12 : 0.1) }}>
        <Rise
          frame={frame}
          lines={['This is Your Product.']}
          at={cue('show', 'this')}
          style={{ fontFamily: display, fontSize: size, color: C.ink }}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          left: W / 2 - side / 2,
          top: H * 0.58 - side / 2 + (1 - enter) * 90,
          width: side,
          height: side,
          borderRadius: corner(side),
          background: named > 0.5 ? C.accent : C.card,
          transform: `rotate(${Math.sin(frame / 24) * 1.5}deg)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: sans,
          fontWeight: 600,
          fontSize: side * 0.07,
          color: named > 0.5 ? C.onAccent : C.muted,
        }}
      >
        {named > 0.5 ? 'the product at work' : 'the thing that goes wrong'}
      </div>
    </AbsoluteFill>
  )
}

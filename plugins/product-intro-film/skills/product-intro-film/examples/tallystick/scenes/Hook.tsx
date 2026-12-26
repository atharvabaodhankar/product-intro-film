import { AbsoluteFill, useCurrentFrame } from 'remotion'
import { C, display } from '../brand'
import { mix, Rise, S, sp } from '../motion'
import { Quote, useStage } from '../parts'
import { cue, parts } from '../timeline'

/** A file changes, and nobody can tell which copy is the original. */
export function Hook() {
  const frame = useCurrentFrame()
  const { W, H, tall } = useStage()
  const t = parts.hook
  // Already there on the first frame, which is also the thumbnail
  const enter = sp(frame + 30, t.from, S.smooth)
  const roll = sp(frame, cue('hook', 'number') - 6, S.snappy)
  const alarm = frame >= cue('hook', 'number') - 6 && frame < cue('hook', 'later') ? 1 : 0
  const split = sp(frame, cue('hook', 'later'), S.smooth)
  const scale = mix(tall ? 1.05 : 1.08, tall ? 0.8 : 0.78, split)
  const y = mix(H * (tall ? 0.5 : 0.56), H * (tall ? 0.37 : 0.4), split) + (1 - enter) * 90
  const apart = tall ? 0 : 340
  const down = tall ? 400 : 0
  const card = (x: number, dy: number, phase = 0) =>
    ({
      position: 'absolute',
      left: W / 2 - 380,
      top: 0,
      transform: `translate(${x}px, ${y + dy + Math.sin(frame / 21 + phase) * 4}px) translateY(-50%) scale(${scale})`,
      clipPath: enter < 0.999 ? `inset(0 0 ${(1 - Math.min(1, enter * 1.5)) * 100}% 0)` : undefined,
    }) as const
  return (
    <AbsoluteFill style={{ background: C.ice }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: H * (tall ? 0.1 : 0.085) }}>
        <Rise
          frame={frame}
          lines={['A file can change.']}
          at={cue('hook', 'a')}
          out={cue('hook', 'later') - 8}
          style={{ fontFamily: display, fontSize: tall ? 96 : 100, color: C.blueberry }}
        />
      </div>
      {/* The original comes out from behind the edited copy */}
      {split > 0 && <Quote style={card(-apart * split, -down * split * 0.5, 2)} />}
      <Quote roll={roll} alarm={alarm} style={card(apart * split, down * split * 0.5)} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: H * (tall ? 0.76 : 0.73) }}>
        <Rise
          frame={frame}
          lines={tall ? ['Which one is', 'the original?'] : ['Which one is the original?']}
          at={cue('hook', 'which')}
          style={{ fontFamily: display, fontSize: tall ? 104 : 108, color: C.blueberry }}
        />
      </div>
    </AbsoluteFill>
  )
}

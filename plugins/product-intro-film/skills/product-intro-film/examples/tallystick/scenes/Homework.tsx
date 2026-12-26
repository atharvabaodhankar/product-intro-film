import { AbsoluteFill, useCurrentFrame } from 'remotion'
import { C, display, sans } from '../brand'
import { mix, Rise, S, sp } from '../motion'
import { Drip, eyebrow, useStage } from '../parts'
import { after, cue, parts } from '../timeline'

const chips = [
  { text: 'A crypto wallet', word: 'wallet', bg: C.ice, x: -270, y: -170, turn: -5 },
  { text: '12 secret words', word: 'secret', bg: C.lychee, x: 250, y: -85, turn: 4 },
  { text: 'Coins to pay the fees', word: 'coins', bg: C.mangoSoft, x: -210, y: 30, turn: 3 },
  { text: 'A smart contract', word: 'smart', bg: C.mint, x: 270, y: 125, turn: -4 },
  { text: '…and hope it works', word: '', bg: C.white, x: -100, y: 250, turn: 2 },
]

/** A blockchain can tell. But look at the homework. */
export function Homework() {
  const frame = useCurrentFrame()
  const { W, H, tall } = useStage()
  const t = parts.homework
  const but = cue('homework', 'but')
  // The answer rises in the middle, then moves up to make room for the homework
  const up = sp(frame, but - 5, S.smooth)
  return (
    <AbsoluteFill>
      <Drip frame={frame} at={t.from} color={C.blueberry} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: mix(H * 0.5, H * (tall ? 0.1 : 0.115), up),
          transform: `translateY(-50%) scale(${mix(1, tall ? 0.6 : 0.55, up)})`,
        }}
      >
        <Rise
          frame={frame}
          lines={tall ? ['A blockchain', 'can.'] : ['A blockchain can.']}
          at={cue('homework', 'a')}
          style={{ fontFamily: display, fontSize: tall ? 140 : 170, color: C.white }}
        />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: H * (tall ? 0.19 : 0.215) }}>
        <Rise
          frame={frame}
          lines={['But first, you need']}
          at={but + 3}
          style={{ ...eyebrow, fontSize: 36, color: C.ice }}
        />
      </div>
      {chips.map((chip, i) => {
        const at = chip.word ? cue('homework', chip.word) : after('homework', 'contract') + 7
        if (frame < at) return null
        const p = sp(frame, at, S.bouncy)
        const k = tall ? 0.62 : 1
        return (
          <div
            key={chip.text}
            style={{
              position: 'absolute',
              left: W / 2,
              top: H * (tall ? 0.55 : 0.6),
              transform: `translate(-50%, -50%) translate(${chip.x * k}px, ${chip.y * (tall ? 1.25 : 1) - (1 - p) * H}px) rotate(${chip.turn * (2 - p) + Math.sin(frame / 17 + i * 1.7) * 0.5}deg)`,
              display: 'flex',
              alignItems: 'center',
              gap: 24,
              padding: '28px 48px 28px 32px',
              borderRadius: 40,
              background: chip.bg,
              color: C.blueberry,
              fontFamily: sans,
              fontWeight: 800,
              fontSize: tall ? 50 : 64,
              whiteSpace: 'nowrap',
              zIndex: i,
            }}
          >
            <svg viewBox="0 0 24 24" width={58} height={58}>
              <circle cx="12" cy="12" r="11" fill={C.cherry} />
              <path d="M8 8l8 8M16 8l-8 8" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
            </svg>
            {chip.text}
          </div>
        )
      })}
    </AbsoluteFill>
  )
}

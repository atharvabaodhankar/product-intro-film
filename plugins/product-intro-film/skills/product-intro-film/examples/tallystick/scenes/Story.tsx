import { AbsoluteFill, useCurrentFrame } from 'remotion'
import { C, code, display, FLAVORS, QUOTE, sans } from '../brand'
import { clamp01, ease, gone, mix, Rise, S, sp } from '../motion'
import { layers, Pop } from '../Pop'
import { eyebrow, Pill, Quote, useStage } from '../parts'
import { cue, parts } from '../timeline'

const HEX = QUOTE.hash.slice(2, 26).match(/../g) ?? []
const flavorOf = layers(QUOTE.hash, 0, 1).map((l) => l.flavor)

const noise = (i: number, frame: number) => {
  const x = Math.sin(i * 91.7 + Math.floor(frame / 2) * 13.3) * 43758.5453
  return '0123456789abcdef'[Math.floor((x - Math.floor(x)) * 16)]
}

/** The fingerprint as a code. It settles from noise, then its flavor bytes light up as the pop fills. */
function Fingerprint({
  frame,
  settle,
  lit,
  size,
}: {
  frame: number
  settle: number
  lit: number
  size: number
}) {
  let n = 0
  const ch = (c: string) => {
    const i = n++
    return frame > settle + i * 0.85 ? c : noise(i, frame)
  }
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: `${size * 0.45}px ${size * 0.8}px`,
        borderRadius: size * 1.1,
        background: C.blueberry,
        color: '#fff',
        fontFamily: code,
        fontSize: size,
        lineHeight: 1,
        whiteSpace: 'pre',
      }}
    >
      <span style={{ color: '#bdb7ea' }}>0x</span>
      {HEX.map((pair, i) => {
        const flavor = i >= 6 ? flavorOf[i - 6] : -1
        const on = flavor >= 0 && lit > (i - 6 + 0.4) / 6
        return (
          <span
            key={i}
            style={{
              padding: `${size * 0.14}px ${size * 0.07}px`,
              margin: `${-size * 0.14}px 0`,
              borderRadius: size * 0.22,
              background: on ? FLAVORS[flavor] : 'transparent',
              color: on && (flavor === 1 || flavor === 4) ? C.blueberry : '#fff',
              boxShadow: on && flavor === 5 ? 'inset 0 0 0 3px #8478ff' : undefined,
            }}
          >
            {ch(pair[0])}
            {ch(pair[1])}
          </span>
        )
      })}
      <span style={{ color: '#bdb7ea' }}>…</span>
    </div>
  )
}

const FileIcon = ({ size }: { size: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} style={{ flex: 'none' }}>
    <path d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" fill={C.blueberry} />
    <path d="M14 2v5h5Z" fill="#3c9dff" />
    <path d="M8 13h8M8 17h5" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
)

const Tick = ({ size, good }: { size: number; good: boolean }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} style={{ flex: 'none' }}>
    <circle cx="12" cy="12" r="11" fill={good ? '#19b88a' : C.cherry} />
    {good ? (
      <path
        d="M7 12.5l3.4 3.4L17 9"
        fill="none"
        stroke="#fff"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ) : (
      <path d="M8 8l8 8M16 8l-8 8" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    )}
  </svg>
)

/** Pick a file, its fingerprint, the twin pop, the frozen half, and checking a copy: one stage, no cuts. */
export function Story() {
  const frame = useCurrentFrame()
  const { W, H, tall } = useStage()
  const k = tall ? 0.8 : 1
  const cx = W / 2
  const mid = H * (tall ? 0.47 : 0.535)
  const fz = parts.freeze
  const fp = parts.fingerprint
  const tw = parts.twin
  const ck = parts.check
  const ml = parts.melt

  // Headlines, one at a time. Each leaves just before the next arrives.
  const lines: { at: number; text: string[] }[] = [
    { at: cue('freeze', 'pick'), text: ['Pick a file. We freeze it.'] },
    {
      at: cue('fingerprint', 'your'),
      text: tall ? ['Your file never', 'leaves your device.'] : ['Your file never leaves your device.'],
    },
    {
      at: cue('fingerprint', 'only'),
      text: tall ? ['Only its', 'fingerprint does.'] : ['Only its fingerprint does.'],
    },
    { at: cue('twin', 'think'), text: tall ? ['Think of a', 'twin ice pop.'] : ['Think of a twin ice pop.'] },
    { at: cue('twin', 'you'), text: ['You keep one half.'] },
    {
      at: cue('twin', 'the'),
      text: tall
        ? ['The other is frozen', 'on a public blockchain.']
        : ['The other is frozen on a public blockchain.'],
    },
    {
      at: cue('twin', 'nobody'),
      text: tall ? ['Nobody can change it.', 'Not even us.'] : ['Nobody can change it. Not even us.'],
    },
    {
      at: cue('check', 'later'),
      text: tall ? ['Later, anyone can', 'check a copy.'] : ['Later, anyone can check a copy.'],
    },
    {
      at: cue('check', 'same'),
      text: tall ? ['Same file?', 'The halves match.'] : ['Same file? The halves match.'],
    },
    {
      at: cue('melt', 'change'),
      text: tall ? ['Change one letter,', 'and it melts.'] : ['Change one letter, and it melts.'],
    },
  ]

  // 1. The file
  const fileIn = sp(frame, fz.from + 2, S.snappy)
  const press = cue('freeze', 'freeze')
  const pressed = frame >= press
  const dip = pressed ? Math.sin(clamp01((frame - press) / 9) * Math.PI) * 0.07 : 0
  const fileOut = gone(frame, tw.from - 2)
  const buttonOut = gone(frame, fp.from)
  const device = ease(frame, cue('fingerprint', 'device') - 16, 22)

  // 2. The fingerprint
  const codeAt = cue('fingerprint', 'fingerprint')
  const codeIn = sp(frame, codeAt, S.smooth)
  const codeOut = gone(frame, cue('twin', 'you') - 4)

  // 3. The twin pop
  const popIn = sp(frame, cue('twin', 'think') + 4, S.bouncy)
  const pourAt = cue('twin', 'twin')
  const pour = ease(frame, pourAt, 30)
  const keep = sp(frame, cue('twin', 'you'), S.snappy)
  const other = sp(frame, cue('twin', 'the'), S.snappy)
  const frozenAt = cue('twin', 'frozen')
  const ice = sp(frame, frozenAt, S.bouncy)
  const frost = ease(frame, frozenAt + 2, 16)
  const chain = [0, 1, 2].map((i) => sp(frame, cue('twin', 'public') + i * 4, S.bouncy))
  const lock = sp(frame, cue('twin', 'nobody') + 4, S.bouncy)

  // 4. Checking a copy
  const mineOut = gone(frame, ck.from)
  const copyIn = sp(frame, cue('check', 'copy') - 4, S.snappy)
  const halfIn = sp(frame, cue('check', 'same'), S.bouncy)
  const joinAt = cue('check', 'match') - 5
  const join = sp(frame, joinAt, S.snappy)
  const changeAt = cue('melt', 'change')
  const back = sp(frame, changeAt, S.smooth)
  const edit = sp(frame, cue('melt', 'letter') - 4, S.snappy)
  const repour = ease(frame, cue('melt', 'letter'), 14)
  const meltAt = cue('melt', 'melts') - 3
  const melt = sp(frame, meltAt, S.wobble)
  const drip = ease(frame, meltAt + 4, 26)
  const checking = frame >= ck.from

  // Pop geometry: one pop unit in pixels, and how far the halves stand apart
  const popH = 530 * k
  const u = popH / 590
  const gap = (tall ? 120 : 180) / u
  const leftX = checking ? mix(mix(-gap, gap, join), mix(gap - 60 / u, gap - 16, melt), back) : -gap * keep
  const answer = frame >= meltAt + 8 ? 'melted' : frame >= joinAt + 5 && frame < changeAt ? 'match' : null

  return (
    <AbsoluteFill style={{ background: C.ice }}>
      {lines.map((line, i) => {
        const next = lines[i + 1]?.at ?? ml.to + 60
        return (
          frame < next + 4 && (
            <div
              key={line.at}
              style={{ position: 'absolute', left: 0, right: 0, top: H * (tall ? 0.07 : 0.085) }}
            >
              <Rise
                frame={frame}
                lines={line.text}
                at={line.at}
                out={next - 8}
                stagger={1.3}
                style={{ fontFamily: display, fontSize: tall ? 78 : 90, color: C.blueberry }}
              />
            </div>
          )
        )
      })}

      {/* The device the file never leaves */}
      {fileOut < 1 && device > 0 && (
        <svg
          width={W}
          height={H}
          style={{
            position: 'absolute',
            inset: 0,
            transformOrigin: `${cx}px ${mid - 35}px`,
            transform: `scale(${1 - fileOut})`,
          }}
        >
          <rect
            x={cx - (tall ? 495 : 540)}
            y={mid - 205}
            width={tall ? 990 : 1080}
            height={340}
            rx={56}
            fill="none"
            stroke="#7f79ae"
            strokeWidth={6}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={1 - device}
          />
        </svg>
      )}
      {fileOut <= 0 && device >= 0.85 && (
        <div
          style={{
            position: 'absolute',
            left: cx - (tall ? 495 : 540) + 56,
            top: mid - 205 - 24,
            padding: '4px 18px',
            background: C.ice,
            color: C.muted,
            ...eyebrow,
            fontSize: 32,
            transform: `scale(${1 - fileOut})`,
          }}
        >
          Your device
        </div>
      )}

      {/* The file */}
      {fileIn > 0 && fileOut < 1 && (
        <div
          style={{
            position: 'absolute',
            left: cx,
            top: mid - 30,
            width: tall ? 880 : 900,
            whiteSpace: 'nowrap',
            transform: `translate(-50%, -50%) translateY(${(1 - fileIn) * 120}px) scale(${(1 - dip) * (1 - fileOut)})`,
            clipPath: fileIn < 0.99 ? `inset(0 0 ${(1 - clamp01(fileIn * 1.5)) * 100}% 0)` : undefined,
            display: 'flex',
            alignItems: 'center',
            gap: 26,
            padding: '40px 48px',
            borderRadius: 48,
            background: '#fff',
            fontFamily: sans,
            color: C.blueberry,
            boxShadow: `0 14px 0 ${C.blueberry}14`,
          }}
        >
          <FileIcon size={104} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 56, fontWeight: 800, letterSpacing: '-0.01em' }}>quote-2041.pdf</div>
            <div style={{ fontSize: 34, fontWeight: 500, color: C.muted }}>84 KB · PDF</div>
          </div>
          {pressed && (
            <Pill
              bg={C.mangoSoft}
              size={34}
              style={{ transform: `scale(${sp(frame, press + 3, S.bouncy)})` }}
            >
              Freezing…
            </Pill>
          )}
        </div>
      )}
      {fileIn > 0 && buttonOut < 1 && (
        <div
          style={{
            position: 'absolute',
            left: cx,
            top: mid + 175,
            transform: `translate(-50%, -50%) scale(${sp(frame, fz.from + 8, S.bouncy) * (1 - buttonOut) * (1 - dip * 2)})`,
          }}
        >
          <Pill bg={pressed ? '#b80f3a' : C.cherry} color="#fff" size={52}>
            Freeze
          </Pill>
        </div>
      )}

      {/* The fingerprint leaves the device */}
      {frame >= codeAt && codeOut < 1 && (
        <div
          style={{
            position: 'absolute',
            left: cx,
            top: mix(mid + 40, H * (tall ? 0.78 : 0.9), codeIn),
            transform: `translate(-50%, -50%) scale(${mix(0.4, 1, codeIn) * (1 - codeOut)})`,
          }}
        >
          <Fingerprint frame={frame} settle={codeAt + 10} lit={pour} size={tall ? 34 : 46} />
        </div>
      )}

      {/* The blockchain: a row of blocks that runs off the frame */}
      {chain.map(
        (p, i) =>
          p > 0 && (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: cx + (gap + 316 - 220) * u + (tall ? 190 : 290) + i * (tall ? 200 : 290),
                top: mid - 20 * u,
                transform: `translate(-50%, -50%) scale(${p})`,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <div style={{ width: tall ? 40 : 70, height: 14, background: '#fff', opacity: 0.85 }} />
              <div
                style={{
                  width: tall ? 160 : 220,
                  height: tall ? 160 : 220,
                  borderRadius: 40,
                  background: '#ffffff9e',
                  boxShadow: 'inset 0 0 0 7px #fff',
                  display: 'grid',
                  alignContent: 'center',
                  gap: 16,
                  padding: '0 36px',
                }}
              >
                {[1, 0.7, 0.45].map((w) => (
                  <div
                    key={w}
                    style={{ height: 14, width: `${w * 100}%`, borderRadius: 7, background: '#fff' }}
                  />
                ))}
              </div>
            </div>
          )
      )}

      {/* The twin pop */}
      {popIn > 0 && (
        <div
          style={{
            position: 'absolute',
            left: cx,
            top: mid,
            transform: `translate(-50%, -50%) translateY(${Math.sin(frame / 19) * 5}px) scale(${popIn})`,
          }}
        >
          <Pop
            id="story"
            height={popH}
            left={{
              hash: QUOTE.hash,
              fill: pour,
              x: leftX - (checking ? mineOut * (1 - halfIn) * 0 : 0),
              tilt: -8 * melt,
              scale: checking ? halfIn : 1 - mineOut,
              hidden: checking ? halfIn <= 0 : mineOut >= 1,
              next: checking ? QUOTE.changedHash : undefined,
              nextFill: repour,
            }}
            right={{ hash: QUOTE.hash, fill: pour, x: gap * other }}
            ice={ice}
            frost={frost}
            drip={drip}
            puddle={drip}
            shine={clamp01(pour * 2 - 1) * (1 - drip)}
          />
        </div>
      )}

      {/* Frost sparkles when the half freezes, and a click when two halves match */}
      {[
        [-175, -250, 1],
        [165, -285, 0.7],
        [205, -40, 0.85],
        [-190, 60, 0.6],
        [150, 215, 0.75],
      ].map(([dx, dy, size], i) => {
        const at = frozenAt + 3 + i * 3
        const grow = sp(frame, at, S.bouncy)
        const shrink = gone(frame, at + 16)
        if (frame < at || shrink >= 1) return null
        return (
          <svg
            key={i}
            viewBox="-12 -12 24 24"
            width={84 * size}
            height={84 * size}
            style={{
              position: 'absolute',
              left: cx + (gap + 327 - 220) * u + dx * k,
              top: mid + dy * k,
              transform: `translate(-50%, -50%) scale(${grow * (1 - shrink)}) rotate(${(1 - grow) * 40}deg)`,
            }}
          >
            <path d="M0-11Q0 0 11 0Q0 0 0 11Q0 0-11 0Q0 0 0-11Z" fill="#fff" />
          </svg>
        )
      })}
      {frame >= joinAt + 4 && gone(frame, joinAt + 16) < 1 && (
        <svg
          viewBox="-60 -70 120 70"
          width={150}
          height={88}
          style={{
            position: 'absolute',
            left: cx + gap * u,
            top: mid - popH / 2 - 14,
            transform: 'translate(-50%, -100%)',
          }}
        >
          {[-32, 0, 32].map((turn) => {
            const p = sp(frame, joinAt + 4, S.snappy)
            const q = gone(frame, joinAt + 16)
            return (
              <path
                key={turn}
                d={`M0 ${-14 - p * 14 - q * 22}V${-14 - p * 44}`}
                transform={`rotate(${turn})`}
                stroke="#19b88a"
                strokeWidth="9"
                strokeLinecap="round"
              />
            )
          })}
        </svg>
      )}

      {/* Labels under the halves */}
      {keep > 0 && mineOut < 1 && (
        <div
          style={{
            position: 'absolute',
            left: cx + (-gap + 124 - 220) * u,
            top: mid + popH / 2 + 52,
            transform: `translate(-50%, -50%) scale(${sp(frame, cue('twin', 'you') + 6, S.bouncy) * (1 - mineOut)})`,
          }}
        >
          <Pill bg="#fff" size={36}>
            Yours
          </Pill>
        </div>
      )}
      {frame >= frozenAt + 6 && (
        <div
          style={{
            position: 'absolute',
            left: cx + (gap + 316 - 220) * u,
            top: mid + popH / 2 + 62,
            transform: `translate(-50%, -50%) scale(${sp(frame, frozenAt + 6, S.bouncy)})`,
          }}
        >
          <Pill bg={C.mint} size={36}>
            {lock > 0 && (
              <svg viewBox="0 0 24 24" width={34 * lock} height={34} style={{ flex: 'none' }}>
                <path
                  d="M7 10V7a5 5 0 0 1 10 0v3"
                  fill="none"
                  stroke={C.blueberry}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <rect x="4" y="10" width="16" height="12" rx="4" fill={C.blueberry} />
              </svg>
            )}
            Frozen · 26 Dec 2026
          </Pill>
        </div>
      )}

      {/* Later: someone's copy */}
      {copyIn > 0 && (
        <div
          style={{
            position: 'absolute',
            left: cx - (tall ? 0 : 620),
            top: tall ? H * 0.805 : mid,
            transform: `translate(-50%, -50%) translateX(${(1 - copyIn) * -W * 0.5}px) scale(${tall ? 0.5 : 0.6})`,
          }}
        >
          <div style={{ ...eyebrow, fontSize: 44, color: C.muted, marginBottom: 22, textAlign: 'center' }}>
            A copy
          </div>
          <Quote roll={edit} alarm={frame >= cue('melt', 'letter') - 4 ? 1 : 0} />
        </div>
      )}
      {answer && (
        <div
          style={{
            position: 'absolute',
            left: tall ? cx : cx + gap * u,
            top: H * (tall ? 0.945 : 0.935),
            transform: `translate(-50%, -50%) scale(${sp(frame, answer === 'match' ? joinAt + 5 : meltAt + 8, S.bouncy)})`,
          }}
        >
          <Pill
            bg={answer === 'match' ? C.goodTint : C.badTint}
            color={answer === 'match' ? C.good : C.bad}
            size={40}
          >
            <Tick size={46} good={answer === 'match'} />
            {answer === 'match' ? 'This is the original' : 'It melted. Something changed'}
          </Pill>
        </div>
      )}
    </AbsoluteFill>
  )
}

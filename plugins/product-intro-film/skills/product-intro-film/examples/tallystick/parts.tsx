import type { CSSProperties } from 'react'
import { useVideoConfig } from 'remotion'
import { C, sans } from './brand'
import { clamp01, ease, mix, S, sp } from './motion'

export const useStage = () => {
  const { width: W, height: H } = useVideoConfig()
  return { W, H, tall: H > W }
}

// Fixed "random" numbers, so every render is the same
const seeded = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

/**
 * A color that melts down over the frame from the top, with a dripping edge. The next scene's ground.
 * Hard-edged on purpose: nothing fades.
 */
export function Drip({
  frame,
  at,
  color,
  length = 22,
}: {
  frame: number
  at: number
  color: string
  length?: number
}) {
  const { W, H } = useStage()
  if (frame < at) return null
  const p = ease(frame, at, length)
  if (p >= 1) return <div style={{ position: 'absolute', inset: 0, background: color }} />
  const count = W > 1400 ? 9 : 6
  const unit = W / count
  const a = unit * 0.6
  const b = unit - a
  const stretch = 0.55 + 0.9 * Math.sin(Math.PI * p)
  const base = mix(-420, H + 60, p)
  let d = `M0 -20V${base}`
  for (let i = 0; i < count; i++) {
    const x = i * unit
    const lag = clamp01(p * 1.25 - seeded(i) * 0.25)
    const len = Math.max(a / 2 + b / 2 + 12, (130 + seeded(i + 40) * 210) * stretch * (0.5 + lag * 0.5))
    const tip = base + len - a / 2
    d += `V${tip}A${a / 2} ${a / 2} 0 0 0 ${x + a} ${tip}V${base + b / 2}A${b / 2} ${b / 2} 0 0 1 ${x + unit} ${base + b / 2}`
  }
  d += `V-20Z`
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
      <path d={d} fill={color} />
    </svg>
  )
}

/** One digit that rolls to another inside its own box */
function Roll({ from, to, p }: { from: string; to: string; p: number }) {
  return (
    <span
      style={{
        display: 'inline-block',
        overflow: 'hidden',
        height: '1.1em',
        verticalAlign: 'top',
        lineHeight: 1.1,
      }}
    >
      <span style={{ display: 'block', transform: `translateY(${-p * 50}%)` }}>
        {from}
        <br />
        {to}
      </span>
    </span>
  )
}

const FileIcon = ({ size = 34 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} style={{ flex: 'none' }}>
    <path d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" fill={C.blueberry} />
    <path d="M14 2v5h5Z" fill="#3c9dff" />
    <path d="M8 13h8M8 17h5" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
)

/**
 * The quote that gets edited. `roll` turns ₹14,000 into ₹40,000 (0 to 1); `alarm` colors the change.
 * Drawn 760 wide; scale it with a transform.
 */
export function Quote({
  roll = 0,
  alarm = 0,
  style,
}: {
  roll?: number
  alarm?: number
  style?: CSSProperties
}) {
  const red = alarm > 0.5
  return (
    <div
      style={{
        width: 760,
        padding: '44px 52px 40px',
        borderRadius: 40,
        background: C.white,
        color: C.blueberry,
        fontFamily: sans,
        boxShadow: `0 18px 0 ${C.blueberry}14`,
        ...style,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          fontSize: 28,
          fontWeight: 600,
          color: C.muted,
        }}
      >
        <FileIcon /> quote-2041.pdf
      </div>
      <div style={{ fontSize: 60, fontWeight: 800, marginTop: 22, letterSpacing: '-0.02em' }}>
        Website redesign
      </div>
      <div style={{ fontSize: 30, fontWeight: 500, color: C.muted, marginTop: 4 }}>Quote 2041 · 14 March</div>
      <div style={{ height: 4, borderRadius: 2, background: '#dfeaf3', margin: '30px 0 22px' }} />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 36, fontWeight: 600, color: C.muted }}>Total</span>
        <span
          style={{
            fontSize: 84,
            fontWeight: 800,
            letterSpacing: '-0.02em',
            fontVariantNumeric: 'tabular-nums',
            color: red ? C.cherry : C.blueberry,
            background: red ? C.badTint : 'transparent',
            borderRadius: 22,
            padding: '0 18px',
            marginRight: -18,
          }}
        >
          ₹<Roll from="1" to="4" p={roll} />
          <Roll from="4" to="0" p={roll} />
          ,000
        </span>
      </div>
    </div>
  )
}

/** A rounded label: status pills, the address, small stickers */
export function Pill({
  children,
  bg,
  color = C.blueberry,
  size = 34,
  style,
}: {
  children: React.ReactNode
  bg: string
  color?: string
  size?: number
  style?: CSSProperties
}) {
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: size * 0.35,
        padding: `${size * 0.42}px ${size * 0.8}px`,
        borderRadius: size * 1.2,
        background: bg,
        color,
        fontFamily: sans,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1.1,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {children}
    </div>
  )
}

/** Small capitals that say where we are */
export const eyebrow: CSSProperties = {
  fontFamily: sans,
  fontWeight: 700,
  fontSize: 30,
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
}

/** Scale from nothing, with a small bounce. For things that arrive as objects. */
export const pop = (frame: number, at: number, config = S.bouncy) => (frame < at ? 0 : sp(frame, at, config))

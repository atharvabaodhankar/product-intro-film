import type { CSSProperties, ReactNode } from 'react'
import { useVideoConfig } from 'remotion'
import { C, sans } from './brand'
import { ease, S, sp } from './motion'
import { WIPE } from './timeline'

/** The size being rendered. Lay scenes out from W and H, never from fixed pixels, and branch on `tall`. */
export const useStage = () => {
  const { width: W, height: H } = useVideoConfig()
  return { W, H, tall: H > W, story: H / W > 1.5 }
}

/** Fixed "random" numbers, so every render of a frame is the same. Never use Math.random() in a scene. */
export const seeded = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

type Side = 'up' | 'down' | 'left' | 'right'
/**
 * A flat color that sweeps over the frame with a slanted, hard edge, and becomes the next scene's ground.
 * This is the plain version, and every helper in this file is a starting point, not a rule: if the product's
 * own look forbids something here (fills, pills, slants), the product wins and the helper goes. A film is better with a wipe drawn from the product's own shapes
 * (see the Drip in examples/tallystick/parts.tsx): build that, and keep this for the cuts that should not shout.
 */
export function Wipe({
  frame,
  at,
  color,
  length = WIPE,
  to = 'up',
  slant = 0.14,
}: {
  frame: number
  at: number
  color: string
  length?: number
  to?: Side
  slant?: number
}) {
  if (frame < at) return null
  const p = ease(frame, at, length)
  if (p >= 1) return <div style={{ position: 'absolute', inset: 0, background: color }} />
  // Drawn for "up" in a square from 0 to 1, then turned
  const a = (1 + slant) * (1 - p)
  const b = 1 - p * (1 + slant)
  const turn = (x: number, y: number): [number, number] =>
    to === 'up' ? [x, y] : to === 'down' ? [x, 1 - y] : to === 'right' ? [1 - y, x] : [y, x]
  const shape = [turn(0, a), turn(1, b), turn(1, 1.01), turn(0, 1.01)]
    .map(([x, y]) => `${(x * 100).toFixed(3)}% ${(y * 100).toFixed(3)}%`)
    .join(', ')
  return <div style={{ position: 'absolute', inset: 0, background: color, clipPath: `polygon(${shape})` }} />
}

/** A color that opens as a circle from a point: from a logo's dot, a button that was pressed, a cursor */
export function Iris({
  frame,
  at,
  color,
  x,
  y,
  length = WIPE,
}: {
  frame: number
  at: number
  color: string
  x: number
  y: number
  length?: number
}) {
  const { W, H } = useStage()
  if (frame < at) return null
  const p = ease(frame, at, length)
  const reach = Math.hypot(Math.max(x, W - x), Math.max(y, H - y))
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: color,
        clipPath: p >= 1 ? undefined : `circle(${p * reach}px at ${x}px ${y}px)`,
      }}
    />
  )
}

/**
 * A filled, rounded label: a status, an address, a small sticker. Only for products that have filled pills.
 * A product drawn in outlines needs its own label; do not bend this one.
 */
export function Pill({
  children,
  bg,
  color = C.ink,
  size = 34,
  style,
}: {
  children: ReactNode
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

/** One character that rolls to another inside its own box: a price that changes, a counter, a version */
export function Roll({ from, to, p }: { from: string; to: string; p: number }) {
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

/**
 * Text that rolls through several values in one box: a clock, a counter, "40 alerts" becoming "1 incident".
 * `at` is a position in the list and may be between two values while it rolls: animate it with sp() or ease(),
 * and let it rest on whole numbers, or a value sits half-rolled for as long as it holds.
 */
export function Rolling({ values, at, style }: { values: string[]; at: number; style?: CSSProperties }) {
  const p = Math.min(values.length - 1, Math.max(0, at))
  return (
    <span
      style={{ display: 'inline-block', overflow: 'hidden', height: '1.1em', verticalAlign: 'top', lineHeight: 1.1, ...style }}
    >
      <span style={{ display: 'block', transform: `translateY(${(-p * 100) / values.length}%)`, whiteSpace: 'pre' }}>
        {values.map((value, i) => (
          <span key={i} style={{ display: 'block', height: '1.1em' }}>
            {value}
          </span>
        ))}
      </span>
    </span>
  )
}

/** A word whose letters rise one by one. For the product's name at the close, and nowhere else. */
export function Letters({
  frame,
  at,
  text,
  stagger = 1.5,
  style,
}: {
  frame: number
  at: number
  text: string
  stagger?: number
  style?: CSSProperties
}) {
  return (
    <div style={{ textAlign: 'center', lineHeight: 1.1, whiteSpace: 'pre', ...style }}>
      {[...text].map((letter, i) => {
        const p = sp(frame, at + i * stagger, S.bouncy)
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
              style={{ display: 'inline-block', transform: `translateY(${frame < at ? 130 : (1 - p) * 130}%)` }}
            >
              {letter}
            </span>
          </span>
        )
      })}
    </div>
  )
}

/**
 * Text that types itself between two frames. `lines` are rows of [text, color] pieces, so code keeps its colors.
 * Show the product's real request or command, shortened to fit: people who know the field will read it.
 */
export function Typed({
  frame,
  from,
  to,
  lines,
  size,
  style,
}: {
  frame: number
  from: number
  to: number
  lines: [string, string][][]
  size: number
  style?: CSSProperties
}) {
  const length = lines.flat().reduce((n, [text]) => n + text.length, 0)
  const typed = Math.max(0, ((frame - from) / (to - from)) * length)
  let seen = 0
  return (
    <div style={{ fontSize: size, lineHeight: 1.6, whiteSpace: 'pre', ...style }}>
      {lines.map((line, i) => (
        <div key={i} style={{ minHeight: size * 1.6 }}>
          {line.map(([text, color], j) => {
            const shown = Math.max(0, Math.min(text.length, Math.floor(typed - seen)))
            seen += text.length
            return (
              <span key={j} style={{ color }}>
                {text.slice(0, shown)}
              </span>
            )
          })}
        </div>
      ))}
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

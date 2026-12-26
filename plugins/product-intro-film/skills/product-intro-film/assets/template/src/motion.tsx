import type { CSSProperties, ReactNode } from 'react'
import { Easing, interpolate, spring } from 'remotion'
import { curve, feel } from './brand'
import { FPS } from './timeline'

// Springs set by how long they take and how much they overshoot (mass 1), then bent by the brand's feel
const preset = (duration: number, bounce: number) => {
  const d = duration * feel.pace
  const b = Math.min(0.6, bounce * feel.bounce)
  return { mass: 1, stiffness: ((2 * Math.PI) / d) ** 2, damping: ((1 - b) * 4 * Math.PI) / d }
}
export const S = {
  /** Things that move across the frame */
  smooth: preset(0.5, 0),
  /** Words rising into place */
  text: preset(0.7, 0),
  /** Interface pieces: cards, buttons */
  snappy: preset(0.42, 0.12),
  /** Objects that arrive: a logo, a badge */
  bouncy: preset(0.5, 0.3),
  /** One playful moment per film, at most */
  wobble: preset(0.6, 0.45),
  /** Leaving is always quicker than arriving */
  exit: preset(0.32, 0),
  /** Slow drifts behind the action */
  slow: preset(1.3, 0),
}
export const clamp01 = (n: number) => Math.min(1, Math.max(0, n))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** 0 before `start`, then a spring to 1 */
export const sp = (frame: number, start: number, config = S.smooth) =>
  frame <= start ? 0 : spring({ frame: frame - start, fps: FPS, config })

/** An exit that really reaches 1, so nothing is left behind at a cut (a plain spring never quite arrives) */
export const gone = (frame: number, start: number) => clamp01(sp(frame, start, S.exit) * 1.04)

const own = Easing.bezier(...curve)
/**
 * 0 to 1 over a fixed number of frames, on the product's own curve. For wipes, for anything that must end
 * on an exact frame, and for products whose interface eases and never springs.
 */
export const ease = (frame: number, start: number, length: number, easing = own) =>
  interpolate(frame, [start, start + length], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  })

/**
 * Words that rise out of their own baseline, one after another, and leave upward. Nothing fades.
 * `lines` are fixed line breaks: decide them per format, never let text wrap on its own.
 * `at` is the frame the first word starts; `out` the frame they leave.
 */
export function Rise({
  frame,
  lines,
  at,
  out,
  stagger = 1.6,
  align = 'center',
  style,
}: {
  frame: number
  lines: string[]
  at: number
  out?: number
  stagger?: number
  align?: 'left' | 'center' | 'right'
  style?: CSSProperties
}) {
  if (frame < at) return null
  let n = 0
  return (
    <div style={{ textAlign: align, lineHeight: 1.08, ...style }}>
      {lines.map((line, row) => (
        <div key={row} style={{ whiteSpace: 'pre' }}>
          {line.split(' ').map((word, i, all) => {
            const delay = n++ * stagger
            const up = sp(frame, at + delay, S.text)
            const away = out === undefined ? 0 : gone(frame, out + delay * 0.5)
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  overflow: 'hidden',
                  verticalAlign: 'top',
                  // Room for descenders and tall letters inside the mask
                  padding: '0.1em 0 0.2em',
                  margin: '-0.1em 0 -0.2em',
                }}
              >
                <span
                  style={{
                    display: 'inline-block',
                    transform: `translateY(${(1 - up) * 115 - away * 130}%)`,
                  }}
                >
                  {word}
                  {i < all.length - 1 ? ' ' : ''}
                </span>
              </span>
            )
          })}
        </div>
      ))}
    </div>
  )
}

/** A block that rises a little while it opens from its top edge, and closes the same way */
export function Block({
  frame,
  at,
  out,
  children,
  style,
  from = 40,
  config = S.smooth,
}: {
  frame: number
  at: number
  out?: number
  children: ReactNode
  style?: CSSProperties
  from?: number
  config?: typeof S.smooth
}) {
  if (frame < at) return null
  const p = sp(frame, at, config)
  const q = out === undefined ? 0 : gone(frame, out)
  if (q >= 1) return null
  return (
    <div
      style={{
        ...style,
        transform: `${style?.transform ?? ''} translateY(${(1 - p) * from - q * 60}px)`,
        clipPath: `inset(-40px -80px ${Math.max(q * 100, (1 - clamp01(p * 1.6)) * 100)}% -80px)`,
      }}
    >
      {children}
    </div>
  )
}

/** Scale from nothing. For things that arrive as objects: a logo, a badge, a sticker. */
export const pop = (frame: number, at: number, config = S.bouncy) => (frame < at ? 0 : sp(frame, at, config))

import { C, FLAVORS } from './brand'

const TOP = 24
const HEIGHT = 400
const LEFT = 'M212 24v400H58a22 22 0 0 1-22-22V190C36 92 112 24 212 24Z'
const RIGHT = 'M228 24v400h154a22 22 0 0 0 22-22V190C404 92 328 24 228 24Z'

/** Same drawing rule as the site: the first bytes of the fingerprint set each layer's thickness, the next its flavor. */
export function layers(hash: string, x0: number, x1: number) {
  const bytes = (hash.slice(2, 26).match(/../g) ?? []).map((pair) => Number.parseInt(pair, 16))
  const weights = bytes.slice(0, 6).map((byte) => 0.45 + byte / 255)
  const total = weights.reduce((sum, w) => sum + w, 0)
  const mid = (x0 + x1) / 2
  let y = TOP
  let last = -1
  return weights.map((weight, i) => {
    let flavor = (bytes[i + 6] ?? 0) % FLAVORS.length
    if (flavor === last) flavor = (flavor + 1) % FLAVORS.length
    last = flavor
    const top = Math.round(y)
    y += (weight / total) * HEIGHT
    const wave = top + (i % 2 ? 26 : -26)
    const d =
      i === 0
        ? `M${x0} 0H${x1}V440H${x0}Z`
        : `M${x0} ${top}Q${(x0 + mid) / 2} ${wave} ${mid} ${top}T${x1} ${top}V440H${x0}Z`
    return { d, flavor, top }
  })
}

export type Half = {
  /** Fingerprint that colors this half */
  hash: string
  /** Offset in pop units (the pop is 400 wide) */
  x?: number
  y?: number
  /** Degrees, around the foot of the stick */
  tilt?: number
  /** 0 to 1: how far the flavors have poured in, from the top. The rest is an empty mold. */
  fill?: number
  /** A second fingerprint that pours over the first, 0 to 1 */
  next?: string
  nextFill?: number
  scale?: number
  hidden?: boolean
}

/**
 * The twin ice pop, with each half free to move. `drip` and `puddle` melt the left half;
 * `frost` ices the right one.
 */
export function Pop({
  id,
  height,
  left,
  right,
  drip = 0,
  puddle = 0,
  frost = 0,
  ice = 0,
  shine = 1,
}: {
  id: string
  height: number
  left: Half
  right: Half
  drip?: number
  puddle?: number
  frost?: number
  /** 0 to 1: a block of ice grows around the right half */
  ice?: number
  shine?: number
}) {
  const l = layers(left.hash, 30, 214)
  const lNext = left.next ? layers(left.next, 30, 214) : null
  const r = layers(right.hash, 226, 410)
  const dripColor = FLAVORS[(lNext && (left.nextFill ?? 0) > 0.9 ? lNext : l).at(-1)?.flavor ?? 0]
  const place = (h: Half, cx: number) =>
    `translate(${h.x ?? 0} ${h.y ?? 0}) rotate(${h.tilt ?? 0} ${cx} 560) translate(${cx} 300) scale(${h.scale ?? 1}) translate(${-cx} -300)`
  return (
    <svg
      viewBox="20 10 400 590"
      height={height}
      width={(height * 400) / 590}
      style={{ overflow: 'visible', display: 'block' }}
    >
      <clipPath id={`${id}l`}>
        <path d={LEFT} />
      </clipPath>
      <clipPath id={`${id}r`}>
        <path d={RIGHT} />
      </clipPath>
      <clipPath id={`${id}lf`}>
        <rect x="0" y="0" width="440" height={24 + 400 * (left.fill ?? 1)} />
      </clipPath>
      <clipPath id={`${id}ln`}>
        <rect x="0" y="0" width="440" height={24 + 400 * (left.nextFill ?? 0)} />
      </clipPath>
      <clipPath id={`${id}rf`}>
        <rect x="0" y="0" width="440" height={24 + 400 * (right.fill ?? 1)} />
      </clipPath>
      {!left.hidden && puddle > 0 && (
        <ellipse
          cx={124 + (left.x ?? 0)}
          cy={582 + (left.y ?? 0)}
          rx={100 * puddle}
          ry={15 * puddle}
          fill={dripColor}
        />
      )}
      {!right.hidden && (
        <g transform={place(right, 315)}>
          {ice > 0 && (
            <rect
              x="218"
              y="-8"
              width="218"
              height="606"
              rx="46"
              fill="#fff"
              opacity="0.62"
              transform={`translate(327 295) scale(${ice}) translate(-327 -295)`}
            />
          )}
          <rect x="294" y="410" width="42" height="160" rx="21" fill={C.stick} />
          <path d={RIGHT} fill={C.empty} />
          <g clipPath={`url(#${id}r)`}>
            <g clipPath={`url(#${id}rf)`}>
              {r.map((layer) => (
                <path key={layer.d} d={layer.d} fill={FLAVORS[layer.flavor]} />
              ))}
            </g>
            {frost > 0 && (
              <>
                <rect x="220" y="0" width="200" height="440" fill={C.ice} opacity={0.5 * frost} />
                <path d="M228 24h14v400h-14Z" fill="#fff" opacity={0.55 * frost} />
              </>
            )}
          </g>
          {frost > 0 && (
            <path
              d="M352 96c22 22 34 52 36 86"
              fill="none"
              stroke="#fff"
              strokeWidth="15"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset={1 - frost}
            />
          )}
          {ice > 0 && (
            <g
              transform={`translate(327 295) scale(${ice}) translate(-327 -295)`}
              fill="none"
              stroke="#fff"
              strokeLinecap="round"
            >
              <rect x="218" y="-8" width="218" height="606" rx="46" strokeWidth="9" />
              <path d="M412 300v90M412 420v26" strokeWidth="9" opacity="0.9" />
            </g>
          )}
        </g>
      )}
      {!left.hidden && (
        <g transform={place(left, 124)}>
          <rect x="104" y="410" width="42" height="160" rx="21" fill={C.stick} />
          <path d={LEFT} fill={C.empty} />
          <g clipPath={`url(#${id}l)`}>
            <g clipPath={`url(#${id}lf)`}>
              {l.map((layer) => (
                <path key={layer.d} d={layer.d} fill={FLAVORS[layer.flavor]} />
              ))}
            </g>
            {lNext && (
              <g clipPath={`url(#${id}ln)`}>
                {lNext.map((layer) => (
                  <path key={layer.d} d={layer.d} fill={FLAVORS[layer.flavor]} />
                ))}
              </g>
            )}
          </g>
          {drip > 0 && (
            <path
              fill={dripColor}
              transform={`translate(0 402) scale(1 ${drip}) translate(0 -402)`}
              d="M50 400h150v24c-10 0-8 66-24 66s-12-52-28-52-10 30-24 30-10-34-26-34-10 74-26 74-10-60-22-60Z"
            />
          )}
          {shine > 0 && (left.fill ?? 1) > 0.5 && (
            <path
              d="M72 190c4-54 36-92 80-110"
              fill="none"
              stroke="#fff"
              strokeWidth="17"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset={1 - shine}
            />
          )}
        </g>
      )}
    </svg>
  )
}

import { AbsoluteFill, useCurrentFrame } from 'remotion'
import { C, code, display } from '../brand'
import { Rise, S, sp } from '../motion'
import { Drip, eyebrow, Pill, useStage } from '../parts'
import { after, apiMarks, parts } from '../timeline'

// The cURL sample from the docs, with the film's own fingerprint
const lines: [string, string][][] = [
  [
    ['curl ', '#f3f1ff'],
    ['https://api.tallystick.baodhankar.com/v1/records', C.mango],
    [' \\', '#8880cc'],
  ],
  [
    ['  -H ', C.lychee],
    ['"Authorization: Bearer $TALLYSTICK_KEY"', '#f3f1ff'],
    [' \\', '#8880cc'],
  ],
  [
    ['  -H ', C.lychee],
    ['"Content-Type: application/json"', '#f3f1ff'],
    [' \\', '#8880cc'],
  ],
  [
    ['  -d ', C.lychee],
    ['\'{"hash": "149a9dc4…e8df"}\'', C.mint],
  ],
]
const tallLines: [string, string][][] = [
  [
    ['curl ', '#f3f1ff'],
    ['api.tallystick.baodhankar.com/v1/records', C.mango],
    [' \\', '#8880cc'],
  ],
  [
    ['  -H ', C.lychee],
    ['"Authorization: Bearer $KEY"', '#f3f1ff'],
    [' \\', '#8880cc'],
  ],
  [
    ['  -H ', C.lychee],
    ['"Content-Type: application/json"', '#f3f1ff'],
    [' \\', '#8880cc'],
  ],
  [
    ['  -d ', C.lychee],
    ['\'{"hash": "149a9dc4…e8df"}\'', C.mint],
  ],
]

/** For people who write code, all of it is one API call. */
export function Api() {
  const frame = useCurrentFrame()
  const { W, H, tall } = useStage()
  const t = parts.api
  const src = tall ? tallLines : lines
  const length = src.flat().reduce((n, [text]) => n + text.length, 0)
  const typed = Math.max(0, ((frame - apiMarks.type) / (apiMarks.typed - apiMarks.type)) * length)
  const doneAt = apiMarks.typed
  const answerAt = apiMarks.answer
  const frozenAt = apiMarks.anchored
  const card = sp(frame, apiMarks.card, S.snappy)
  let seen = 0
  const size = tall ? 32 : 43
  return (
    <AbsoluteFill>
      <Drip frame={frame} at={t.from} color={C.blueberry} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: H * (tall ? 0.09 : 0.075) }}>
        <Rise
          frame={frame}
          lines={tall ? ['Blockchain is just', 'an API now.'] : ['Blockchain is just an API now.']}
          at={apiMarks.headline}
          style={{ fontFamily: display, fontSize: tall ? 84 : 100, color: '#fff' }}
        />
      </div>
      {card > 0 && (
        <div
          style={{
            position: 'absolute',
            left: W / 2,
            top: H * (tall ? 0.5 : 0.52),
            width: tall ? 1000 : 1580,
            transform: `translate(-50%, -50%) translateY(${(1 - card) * 140}px)`,
            clipPath: card < 0.99 ? `inset(0 0 ${(1 - Math.min(1, card * 1.5)) * 100}% 0)` : undefined,
            padding: tall ? '44px 46px' : '52px 68px',
            borderRadius: 40,
            background: C.deep,
            boxShadow: 'inset 0 0 0 4px #372e82',
            fontFamily: code,
            fontSize: size,
            lineHeight: 1.6,
            whiteSpace: 'pre',
          }}
        >
          <div style={{ ...eyebrow, fontSize: 30, color: '#bdb7ea', marginBottom: 18 }}>Freeze a file</div>
          {src.map((line, i) => (
            <div key={i} style={{ minHeight: size * 1.6 }}>
              {line.map(([text, color]) => {
                const shown = Math.max(0, Math.min(text.length, Math.floor(typed - seen)))
                seen += text.length
                return (
                  <span key={text} style={{ color }}>
                    {text.slice(0, shown)}
                  </span>
                )
              })}
            </div>
          ))}
          <div
            style={{ minHeight: size * 1.6, marginTop: 14, display: 'flex', alignItems: 'center', gap: 18 }}
          >
            {frame >= answerAt && (
              <>
                <span style={{ color: '#8880cc' }}>→</span>
                <span style={{ color: '#f3f1ff' }}>{'{ "status": '}</span>
                <span
                  style={{
                    color: C.blueberry,
                    background: frame >= frozenAt ? C.mint : C.mangoSoft,
                    padding: '0 16px',
                    borderRadius: 14,
                    transform: `scale(${frame >= frozenAt ? sp(frame, frozenAt, S.bouncy) * 0.2 + 0.8 : sp(frame, answerAt, S.bouncy)})`,
                  }}
                >
                  {frame >= frozenAt ? '"anchored"' : '"pending"'}
                </span>
                <span style={{ color: '#f3f1ff' }}>{'}'}</span>
              </>
            )}
          </div>
        </div>
      )}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: H * (tall ? 0.84 : 0.865),
          display: 'flex',
          justifyContent: 'center',
          gap: tall ? 18 : 28,
        }}
      >
        {['No Solidity', 'No wallet', 'No gas fees'].map((text, i) => {
          const at = Math.max(after('api', 'call'), doneAt) + 4 + i * 5
          return (
            <Pill
              key={text}
              bg="#2f2678"
              color="#fff"
              size={tall ? 34 : 46}
              style={{ transform: `scale(${sp(frame, at, S.bouncy)})` }}
            >
              {text}
            </Pill>
          )
        })}
      </div>
    </AbsoluteFill>
  )
}

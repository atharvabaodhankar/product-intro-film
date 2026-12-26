# Motion, layout and the Remotion traps

## Contents

- How a scene is built
- The rules of movement
- Reading time
- Layout for more than one format
- The helpers you have
- Building the film's own transition
- Showing the product's interface
- Remotion traps
- Keeping renders fast

## How a scene is built

A scene is a React component that reads the current frame and draws that frame. Nothing remembers the
frame before: every position, scale and mask is computed from the frame number.

```tsx
export function Reveal() {
  const frame = useCurrentFrame()          // the film's frame, not the scene's
  const { W, H, tall } = useStage()        // the size being rendered
  const t = parts.reveal                   // this beat: t.from, t.say, t.to
  const landed = sp(frame, cue('reveal', 'tallystick'), S.bouncy)   // 0 to 1 from the spoken word
  ...
}
```

Time comes from the timeline, in this order of preference:

1. `cue(beat, word)`: the frame a spoken word starts (two frames early, so type lands with the voice).
   `after(beat, word)` is the frame it ends.
2. `parts.beat.from` / `.to`: the beat's first frame and the next beat's first frame. For wipes.
3. `inside(beat, seconds)`: only when the picture has its own clock, like typing.

A frame number typed into a scene is a bug waiting for the next script change. If several things in a
scene and in the score need the same picture-driven moments, compute them once, export them from
`src/timeline.ts`, and import them in both places (see `apiMarks` in `examples/tallystick/timeline.ts`).

Scenes are registered in `src/Film.tsx` with the first and last beat they cover. A scene stays mounted a
little longer than one transition (`WIPE` frames, from `src/timeline.ts`) into the next one, so the next
scene's wipe has something to cover. If the film's transition needs to be longer, change `WIPE`: a
transition that outlasts it shows bare ground behind the incoming scene, and nothing warns you. One scene can run across
several beats, and should when an object is carried through them.

## The rules of movement

**Nothing fades.** Opacity ramps are what every template video does, and they make edges mushy at 30
frames a second. Things arrive by rising out of a mask, scaling from nothing, sliding from an edge, or
being revealed by a wipe; they leave the same ways. A very calm brand may dissolve between two grounds;
even there, text and objects should not fade.

**One thing moves at a time.** The eye follows one move. When several things arrive together, stagger
them by one to three frames so they read as one gesture with an order. If two unrelated things move at
once, the viewer sees neither.

**Arrive on the word.** A headline starts when its first word is spoken. An object appears when it is
named. This is the single strongest effect in the film: picture and voice feel like one mind.

**Springs, set by time and bounce.** `S.smooth`, `S.text`, `S.snappy`, `S.bouncy`, `S.wobble`,
`S.exit`, `S.slow`. They are bent by `feel` in `src/brand.ts`, so the whole film shares a character.
`ease()` moves on the product's own curve over a fixed number of frames: use it for things that must end
on an exact frame, like wipes, and everywhere for a product whose interface eases and never springs.

**Leaving is quicker than arriving**, and finishes. A spring never quite reaches 1, so an element that
"left" can sit there one pixel tall at a cut. `gone(frame, start)` reaches 1; stop drawing the element
when it does.

**Carry things over.** The strongest cut is no cut: the file card from scene one becomes the object of
scene two. Before starting a new scene, ask what from the last one can stay, move, or turn into the next
thing.

**Leave by the nearest exit.** Something leaving should not cross the headline or the main object on its
way out. Scale it down in place, or send it off the nearest edge.

**Holds are alive, text is still.** During a hold, objects may drift a few pixels or tilt half a degree on
a slow sine, so the frame does not look frozen. Text does not move while it is being read.

**Scale tells importance.** The turn and the close use type three times larger than the rest. If
everything is the same size, nothing is the moment.

## Reading time

A viewer needs time to find the text, read it, and look at what it points to.

- A headline stays at least **0.3 seconds per word plus 0.5**, and never less than 1.2 seconds.
- A result (the match, the success, the error) holds about a second with nothing else moving.
- The close holds three seconds after the voice.

If a beat's narration is shorter than its headline needs, raise that beat's `tail` or `min`, or let the
headline stay on screen into the next beat. Lines held too briefly are the most common defect in a first
build, and the builder cannot feel them because the builder already knows what the text says.

## Layout for more than one format

Every scene is laid out twice or three times from the same code:

- Position from `W` and `H` (fractions of the frame), never from fixed pixels.
- Branch on `tall` (portrait) for: line breaks, font sizes, stacking side-by-side things vertically, and
  how far apart things spread. `story` is true for 9:16.
- **Set line breaks yourself**, per format: `lines={tall ? ['A blockchain', 'can.'] : ['A blockchain can.']}`.
  Text that wraps on its own will wrap in the wrong place in one of the formats.
- Sizes that have worked in the wide format (1920 across): headlines 90 to 110 px, large statements 170
  to 330 px, supporting text 44 to 64 px, and **no text that must be read under 40 px** (about 1/48 of
  the width; a 30 px label is six pixels tall on a phone). In the tall format (1080 across): headlines 84
  to 104 px, supporting text 40 to 56 px, nothing under 32 px. A film whose story is carried by small
  labels (logs, data, code) should be posted in the tall format, and those labels made as large as the
  layout allows.
- Keep text and important objects inside the middle 88% of the width and height. In 9:16, also keep clear
  of the top 14% and bottom 20%, where apps draw their own buttons.
- An object drawn at a fixed design size (a card 760 px wide) is easiest to place with
  `transform: scale()` chosen per format.

Check every scene in every format with stills. A layout that was only looked at in wide is broken in tall
more often than not.

## The helpers you have

In `src/motion.tsx`:

| | |
| --- | --- |
| `sp(frame, start, config)` | 0 before `start`, then a spring to 1 |
| `gone(frame, start)` | A quick exit that truly reaches 1 |
| `ease(frame, start, length)` | 0 to 1 over a fixed number of frames |
| `pop(frame, at)` | A scale for things that arrive as objects |
| `mix(a, b, t)`, `clamp01(n)` | Small arithmetic |
| `<Rise lines at out />` | Words rising from their own baseline one after another, leaving upward |
| `<Block at out />` | Any block rising while it opens from its top edge |

In `src/parts.tsx`:

| | |
| --- | --- |
| `useStage()` | `W`, `H`, `tall`, `story` |
| `seeded(i)` | Repeatable "random" numbers |
| `<Wipe at color to slant />` | A flat color sweeping in with a slanted hard edge: the next scene's ground |
| `<Iris at color x y />` | A color opening as a circle from a point |
| `<Pill bg />` | A filled, rounded label (only for products that have them) |
| `<Roll from to p />` | One character rolling into another: a digit in a price |
| `<Rolling values at />` | Text rolling through several values: a clock, a counter, "40 alerts" to "1 incident" |
| `<Letters at text />` | A word arriving letter by letter. For the name at the close, only |
| `<Typed from to lines />` | Colored text typing itself between two frames |
| `eyebrow` | The style for small capitals above a headline |

From `src/brand.ts`: `C` (colors by role), `P` (the palette), `corner(side)`, `curve`, `feel`, and the
faces.

Add the film's own parts to `src/parts.tsx`: the product's object, its logo drawn from the real SVG
paths, its transition, its own kind of label. Remove the helpers the product's look rules out.

## Building the film's own transition

The transition is the film's signature, seen four or five times. Draw it from the product's picture:
a melting edge for an ice pop brand, a page turning for a writing tool, a shutter for a camera app, a
line drawn across for a ledger, the logo's own shape growing until it fills the frame.

How `Drip` in `examples/tallystick/parts.tsx` does it, as a pattern:

1. One progress value from `ease(frame, at, length)`, about 20 to 24 frames long.
2. An SVG path over the whole frame, filled with the next scene's ground color, whose leading edge is
   computed from the progress value. The edge is hard, never blurred.
3. Irregularity from `seeded(i)`, so it looks made and not computed, and is the same on every render.
4. When progress reaches 1, return a plain full-frame rectangle.

The new scene draws its wipe first and its own content above it, timed to start as the wipe passes.
Give the beat a `lead` of 0.6 to 1.0 so the voice starts on a settled frame. Keep the transition's
length in `WIPE`, so the scene underneath stays mounted until it is fully covered, and start the new
scene's first headline as the wipe ends, not a beat later: frames of empty ground after a wipe read as a
stall.

## Showing the product's interface

Rebuild the piece of interface the story needs, in JSX, with the product's real colors, type, corner
shapes and words. A rebuilt piece is sharp at any size, can be animated part by part, and shows only what
matters. Show one card, one field, one button: never a whole screen, which is unreadable in a feed.

A screenshot (through Remotion's `<Img>` and `staticFile()`) is right when the interface is the point
and too rich to rebuild, such as a map or a chart. Crop it tight and give it the product's own corner
radius.

For code, show the product's real request or command from its docs, shortened to fit, in its real
syntax colors if it has them. Use a shorter variant for the tall format instead of a smaller font.

## Remotion traps

- **`useCurrentFrame()` is the film's frame here**, because scenes are not wrapped in `<Sequence>`.
  Compare it with absolute frames from the timeline. If you wrap a scene in a `<Sequence>`, the frame
  becomes relative and every `cue()` comparison in it is wrong.
- **CSS animations and transitions do nothing.** Each frame is rendered on its own. Everything comes from
  the frame number.
- **No `Math.random()`, no `Date`.** Frames are rendered out of order and in parallel; anything not
  computed from the frame flickers. Use `seeded(i)`.
- **Import paths:** files that the Node scripts also read (`script.ts`, `timeline.ts`, `voice-data.ts`)
  import each other with the `.ts` ending. Keep React and Remotion imports out of those three files:
  Node cannot load them. That is why colors and fonts live in `brand.ts`, which only scenes import.
- **Masks:** a rising word needs `overflow: hidden` on a wrapper with padding for descenders, as `Rise`
  does. `clipPath: inset()` masks a block without changing layout.
- **SVG ids are global.** A `clipPath id` used by a component drawn twice in one frame collides. Give
  each use its own id.
- **`whiteSpace: 'pre'`** on text whose breaks you set, or the browser will re-wrap it.
- **All Remotion packages must be the same version**, exactly. Adding one at another version breaks the
  render with confusing errors.
- **Sound files are referenced from `public/`** with `staticFile()`. The film reads `music.wav`,
  `sfx.wav` and `voice-level.wav`; run `node scripts/audio.mjs` once before opening the studio.

## Keeping renders fast

A minute of film is 1,800 frames, each a browser screenshot. Blur filters, large soft shadows and
`backdrop-filter` make each one several times slower and are rarely the product's own look anyway.
Flat fills, transforms and clip paths are fast. Use stills while building (`node scripts/stills.mjs --beats` prints every beat's frame numbers without
rendering anything); render the whole film only when the stills look right. `node scripts/film.mjs --draft` makes a quick half-size version to watch the
rhythm, which stills cannot show.

# Sound: the score, the effects, the mix

All of the film's sound except the voice is written as code in `scripts/audio.mjs`, using the small
synthesizer in `scripts/kit.mjs`. That gives three things a music library cannot: nothing to license, a
score that follows this film's story to the frame, and sounds that move when the script moves.

You cannot hear what you write. So this page keeps you inside choices that are known to work, and
`scripts/check.mjs` measures the result. Say in the hand-over that the music and effects have not been
heard by you.

## Contents

- How the score is organised
- Choosing key, tempo and instruments
- Scoring the story
- Sound effects
- The kit
- Levels and the mix
- Using a real music track instead

## How the score is organised

```js
const k = createKit({ seconds: total / FPS + 0.5 })
const chord = harmony('D', 'major')              // the chords of the key
const mark = { turn: T(parts.turn.from), ... }   // the moments the story turns, in seconds

// music, section by section, between the marks
k.pad(...); k.bass(...); k.pluck(...)

k.to('sfx')                                      // everything after this goes to the effects file
k.whoosh(...); k.blip(...)

await k.write()                                  // public/music.wav and public/sfx.wav
```

Times are in seconds; `T(frame)` converts a frame from the timeline. Because every time comes from
`parts`, `cue()` and `after()`, the score re-times itself when the narration changes.

Music and effects are separate files on purpose. While the voice speaks, the music steps well back
(`levels.musicUnderVoice`); the effects only step back a little, because an effect belongs to something
the viewer is watching and should still be heard.

`k.write()` prints a strip for each file, one character per second: `_` silent, then `.` `-` `=` `+`, and
`#` loud. It is the nearest thing you have to hearing the score. Read it: in the music strip the turn and
the close should be the loud places and no stretch should be silent by accident; in the effects strip
there should be a mark wherever something happens on screen and silence elsewhere.

## Choosing key, tempo and instruments

From the brand's personality (see the table in `references/brand.md`):

- **Key:** `harmony('D', 'major')` and the keys near it (G, A, C) are bright and friendly.
  `harmony('A', 'minor')` and E or D minor are cooler and more serious. `chord(1)` is home; in a major
  key `chord(6)` and `chord(4)` feel unsettled and `chord(5)` wants to go home. In a minor key use
  `chord(1)`, `chord(6)`, `chord(3)`, `chord(7)`.
- **Tempo:** `BEAT` is seconds per beat: 0.59 is about 102 a minute (easy, friendly), 0.75 is 80 (calm),
  0.5 is 120 (busy). Sections stretch slightly to fit between marks, which is fine.
- **Lead:** `k.pluck` is a marimba: warm, round, a little playful. `k.keys` is a soft electric piano:
  slower, more grown-up. `k.bell` is for bright single moments.
- **Drums:** kick and shaker for a friendly groove; kick and ticks for a technical one; none at all for a
  calm or premium film, where pads and single notes do the work.

Keep every note inside the key, with one deliberate exception below. Out-of-key notes that you cannot
hear are how a synthesized score goes wrong.

## Scoring the story

The music has the same shape as the script. Name the turning moments in `mark`, then write between them:

| Story | Music |
| --- | --- |
| The problem | Slow chords that do not settle (`chord(6)`, `chord(4)`), few notes, no drums. Room for the voice. |
| The cost piling up | A pulse that grows on a chord that wants to resolve (`chord(2)` then `chord(5)`), ending in `k.riser()` into the turn. |
| The turn | Everything lands on home, exactly on the spoken word: `k.kick`, bass, the home chord struck at once. Nothing just before it: a short gap makes the hit. |
| The turn, in a calm film with no drums | Hold back the home chord until now: let the opening sit only on unsettled chords, leave half a second of near-silence, then play the film's first home chord on the product's name, with one bell or key above it. The arrival does the work the kick would. |
| The name | The home chord held, and a short run of bells going up as the name appears. |
| How it works | The groove: home, fifth, sixth, fourth, with the lead playing broken chords and light drums. This is the longest section; add one layer (bells on each bar) halfway through so it does not stand still. |
| When it goes wrong (a mismatch, a failure) | The drums stop. A chord from the unsettled side. A line of notes going down. |
| For builders | The groove again, lighter. |
| The close | One large warm home chord on the name, a run up with the letters, a last bell with the address. Then a fade (`k.write` fades the last 1.6 seconds). |

Two things matter more than any note choice: **the turn lands on the word**, and **something is taken
away when things go wrong** (the drums, or in a film without drums, the lead and the bass, leaving one
held chord). If the score does only those two, it is already telling the story.

`examples/tallystick/audio.mjs` is a complete score written this way. (It predates `kit.mjs`, so it
defines the same instruments inline; the calls are the same.)

## Sound effects

One sound for each thing the viewer sees happen, on the frame it happens. This is what makes drawn
graphics feel physical.

- **Timing:** a sound belongs to the moment of contact, not the start of the move. Something that springs
  into place lands about 0.2 seconds after its spring starts: `T(cue('cost', 'wallet')) + 0.2`. A
  whoosh starts a frame or two before its wipe: `T(part.from) - 0.05`.
- **Vocabulary:**

  | On screen | Sound |
  | --- | --- |
  | A scene wipes in | `k.whoosh(at, 0.85)` |
  | An object arrives | `k.blip(at, 300, 820)` (pitch going up) |
  | An object leaves | `k.blip(at, 520, 360)` (pitch going down) |
  | Something heavy lands | `k.thud(at)`, or a low `k.pluck` with a short decay |
  | A click, a lock, a digit changing | `k.tick(at)` |
  | Typing, counting | `k.typing(from, to)` |
  | Success, a match | Two `k.bell`s a fourth or fifth apart, 0.1 seconds apart, with a soft `k.kick` |
  | Something is wrong | A tick pair, then one note from outside the key, quietly. This is the one place an out-of-key note belongs. |
  | A list building up | The same sound for each item, each a step lower (heavier) or higher (lighter) |

- **Pitch:** effects that have a pitch use notes from the key, so they sound like part of the music.
- **Pan** follows the picture: `pan` -1 is left, 1 is right. Something that lands on the right of the
  frame sounds from the right. Keep within about ±0.6.
- **Restraint:** not everything needs a sound. Text rising is silent. Two effects closer than a quarter
  of a second blur together. When a moment already has a musical hit (the turn), it needs no effect.

## The kit

`createKit({ seconds })` returns:

| Notes | |
| --- | --- |
| `pluck(at, note, vel, { pan, decay })` | Marimba-like lead |
| `keys(at, note, vel, { pan, decay })` | Soft electric piano |
| `bell(at, note, vel, { pan })` | Glassy, bright, long tail |
| `pad(at, length, notes, vel)` | A held chord, wide |
| `bass(at, length, note, vel)` | |

| Drums and noise | |
| --- | --- |
| `kick(at, vel)`, `shaker(at, vel)` | |
| `noise(at, length, env, { low, high, pan })` | Filtered noise with your own envelope, for anything else |

| Effects | |
| --- | --- |
| `tick(at, vel, pan)`, `whoosh(at, length, vel)`, `blip(at, from, to, vel, pan)` | |
| `thud(at, vel, pan)`, `riser(at, length, vel)`, `typing(from, to, vel)` | |

| Other | |
| --- | --- |
| `to('music' \| 'sfx')` | Which file the next sounds go to |
| `add(at, length, fn, { pan, wet, gain })` | Any sound from your own function of time |
| `rnd()` | Repeatable random numbers |
| `write({ fadeOut })` | Mix and save |

Instruments take their options as an object (`{ pan, decay }`). Effects take `pan` as the last plain
number, or as `{ pan }`; either works.

A note is a name (`'F#4'`, `'Bb2'`) or a number (60 is middle C). `harmony(root, mode)` gives
`chord(degree)` with `.bass`, `.pad` (three notes) and `.arp` (four notes going up);
`chord(1, { add: 2 })` adds a color note for the final chord. `vel` is loudness from 0 to about 1.2.

**What has been heard by a person.** `pluck`, `bell`, `pad`, `bass`, `kick`, `shaker`, `tick`, `whoosh`,
`blip`, the noise rise used by `riser`, and the typing ticks were all used in a film whose maker listened
and approved it. `keys` and the low tone inside `thud` are built the same way but had not been listened
to when this was written. If the film leans on either, say so in the hand-over so the person listens for
it. A calm film is pushed toward `keys` because the pluck is playful; that is fine, and it is exactly
the case to flag.

## Levels and the mix

- `levels` in `src/timeline.ts`: `musicAlone` (0.42), `musicUnderVoice` (0.18), `sfx` (0.55). With no
  recorded voice, music and effects play at full level.
- `scripts/voice-level.mjs` brings the voice to a steady -18 LUFS and holds back its loudest peaks.
- `scripts/master.mjs` turns the finished mix up to -16 LUFS by one fixed amount and holds back only the
  peaks that would go over.
- `scripts/check.mjs` then reports, among other things, how much quieter the pauses are than the speech.
  Around 5 to 10 dB is right: the music is clearly present between lines and clearly under the voice
  during them. Less than 3 dB and the music is competing with the voice; more than 14 and the film goes
  dead between lines.

If `master.mjs` says peaks are being held back a lot, one sound is much louder than the rest: usually the
kick at the turn or a bell chord. Lower its `vel`.

## Using a real music track instead

If the person gives you a track they have the right to use, put it in `public/`, and in `src/Film.tsx`
play it in place of `music.wav` (keep `musicVolume` so it still steps back under the voice). Keep
`scripts/audio.mjs` for the effects only: remove the music sections and leave `k.to('sfx')` and what
follows. A track has its own beats, so tune each beat's `lead` and `tail` in the script until the turn
and the close fall on strong moments of the track; say in the hand-over that you placed them without
hearing it. Never use a track whose licence you have not been told about.

# A finished film, to read

This is the source of a real one-minute film for Tallystick, a product that proves a file existed by a
date and has not changed since, by putting the file's fingerprint on a public blockchain. Its brand is
ice pops: flat candy colors, a fat rounded display face, plain words like "freeze" and "fingerprint".
`frame.png` is one frame of it.

Read it to see how much is decided inside one scene. **Do not copy how it looks.** The ice pop, the drips
and the bounce belong to that product; another product's film built from these scenes would be exactly
the generic film this skill exists to avoid.

## What is here

| File | Read it for |
| --- | --- |
| `script.ts` | The narration. 121 words made 64 seconds |
| `timeline.ts` | The `shape` table of lead and tail per beat as finally tuned, and `apiMarks`: picture-driven moments computed once and shared by a scene and the score |
| `brand.ts` | Colors under the product's own names; real fingerprints computed for the example shown on screen |
| `parts.tsx` | `Drip`, a transition drawn from the brand's picture; `Quote`, a small rebuilt piece of a document with a digit that rolls |
| `Pop.tsx` | The film's one picture as a drawing that can be split, filled, frozen and melted by props |
| `scenes/Hook.tsx` | A first frame that is already a picture; one number changing; one object becoming two |
| `scenes/Homework.tsx` | A headline that moves up to make room; a list that piles up on the spoken words |
| `scenes/Reveal.tsx` | The turn on the brand color; the logo drawn from the real SVG paths |
| `scenes/Story.tsx` | Five beats in one scene, with one object carried through all of them |
| `scenes/Api.tsx` | The product's real request, typed; a shorter variant for the tall format |
| `scenes/Close.tsx` | The name letter by letter, the line, the address |
| `audio.mjs` | A whole score: eight music sections following the story, then every sound effect on its frame |

## Things worth noticing

- Almost no frame numbers are typed in. Nearly everything is `cue(beat, word)` plus or minus a few
  frames.
- Every scene branches on `tall` for line breaks, sizes and stacking.
- In `Story.tsx` the file card, the fingerprint and the pop are one continuous thing changing form, which
  is why five beats of explanation never feel like five scenes.
- In `audio.mjs`, the music's sections are cut at the same marks the scenes use, the drums stop when the
  pop melts, and the only out-of-key note in the film is the one that plays when the number is edited.

## Differences from the template

This film was made before the engine was tidied into the template, so a few names differ:

- Lead and tail per beat live in a `shape` table in `timeline.ts`; in the template they are fields on
  each beat in `script.ts`.
- `audio.mjs` defines its instruments inline; in the template they come from `scripts/kit.mjs` and are
  called as `k.pluck(...)`, with `k.to('sfx')` in place of swapping buffers by hand.
- `Film.tsx` lists scenes as lines of JSX; the template uses a small table.
- `motion.tsx` is not copied here; it is the template's, without the `feel` setting.

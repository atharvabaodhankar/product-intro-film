---
name: product-intro-film
description: Makes a short product film (about a minute) entirely in code - an intro, launch, demo, promo or explainer video for an app, website, API, library or startup - with motion graphics, narration, music, sound effects and captions, all in the product's own colors, type, voice and personality. Use this whenever someone asks for a product video, an intro, launch, promo, demo or explainer video, "a video like Apple, Claude or Gemini makes", a video to post on LinkedIn, X, Product Hunt, YouTube or a landing page, motion graphics for a product, or an AI voiceover for one, even if they never say "film" or "Remotion". Also use it to change a film made this way - re-voice it, shorten it, re-time it, add a 9:16 version, fix a scene. Not for editing camera footage or screen recordings, and not for slide decks.
---

# Product intro film

You are making the film a company with taste would post on launch day: about a minute, one idea,
understood with the sound off, and so clearly *this* product's film that it could not be reused for
another. It is built in code with Remotion, so every frame is deliberate and every change is cheap.

The person who asks for this usually cannot say what they want in film terms. They will say "world
class", "like Apple", "not generic", "people should feel wow". What they mean is: do the research, make
real choices, and do not hand me the average of every AI promo video. The whole skill exists to keep you
away from that average.

## The four ideas everything rests on

**The voice sets the time.** The narration is recorded once, with the time of every word. A timeline turns
those times into frames, and every scene and every sound asks the timeline when a word is spoken. So a
headline lands on the word it shows, a sound lands on the move it belongs to, and when the script changes,
everything moves together. This holds even when there is no recorded voice: the script is still written in
full and its estimated word times still drive the film.

**The product decides every choice.** Colors, type, corner shapes, how things move, which voice, what key
the music is in: each comes from something you found in the product, and you can say what. A choice you
cannot trace back to the product is a default, and defaults are what make a film generic.

**The product's rules outrank this skill's helpers.** The template comes with a few visible parts (a flat
color wipe, a filled pill, a circle that opens). They are starting points. If the product's own look
forbids them (a brand drawn only in outlines, a brand with square corners, one that allows a single accent
element on screen), the helper goes and you draw what the product would. In a trial of this skill on an
outline-only brand, the right film used none of the template's visible parts; the engine underneath was
kept whole. That is the intended split: the engine is reused, the look is made new each time.

**You can see but you cannot hear.** You review the picture with your own eyes, frame by frame, and fix
what you find. You cannot do that for sound. So sound is checked by measurement, the voice is chosen with
the person's ears whenever they can be reached, and the hand-over says plainly that someone must listen
once before it is posted.

## What you need

- Node 22.18 or newer (the scripts run TypeScript files directly). Nothing else to install by hand:
  Remotion brings its own browser and its own ffmpeg.
- The product: its repository, or at least its site. If you cannot find out what the product does and
  what it looks like, ask; that is the one question worth stopping for.
- For narration, an ElevenLabs key (a free one works, with limits). Without one the film is still made,
  with music, effects and words on screen.

Remotion is free for individuals and for companies of up to three people; larger companies need a
company licence. Say so once in the hand-over, and point to remotion.dev/license.

## The steps

Work in this order. The order matters because recordings cost credits and the script keeps changing
while the scenes are built, so the voice is recorded late, on a script that has stopped moving.

### 1. Start the film folder

```sh
node <this skill>/scripts/new-film.mjs <repo>/video <product>-intro
cd <repo>/video && npm install
node scripts/voice.mjs --estimate        # timings guessed from the text: free, instant
node scripts/stills.mjs Wide --cues      # proves the folder works before you change it
```

The folder is self-contained: its own `package.json`, not a workspace of the product's repository, so it
cannot disturb the product's build. `npm install` may warn that a package has an install script not yet
approved; rendering works anyway. The first render downloads a browser (about 130 MB), so it takes a few
minutes once.

The template renders a grey placeholder film of two scenes. Everything named PLACEHOLDER is to be
replaced whole; the engine around it (timeline, motion helpers, scripts) is to be kept.

### 2. Learn the product, then decide the direction

Read `references/brand.md` and do what it says: read the product's own words, find its real colors and
type in its code, look at it running if you can, find the one picture it already owns, and note what its
guidelines forbid.

Then write the direction: five short decisions, each with where it came from.

1. **The sentence.** What a viewer should be able to repeat to a friend afterwards.
2. **The picture.** One visual idea, taken from the product, that the whole film is built around.
3. **The personality**, in three words, and what that means for how things move.
4. **The voice.** Who is speaking, as you would brief a voice actor. Write it even if there is no key
   yet, so a later recording has it.
5. **The music.** Tempo, mood and instruments.

Put the direction at the top of the film folder's `README.md` and tell the person in a few lines. Do not
wait for approval unless they asked to see it first: they can redirect you from the first stills.

### 3. Write the script

Read `references/story.md`. The script lives in `src/script.ts`, one entry per beat. About 110 to 120
words makes a one-minute film. Write it for the ear, check every claim against what the product really
does, and write the on-screen headline for each beat at the same time, because the headlines alone must
tell the story to someone watching muted. Run `--estimate` after every change: it prints how long the
film now runs.

### 4. Build the scenes

Read `references/motion.md`. Put the product's colors, faces, corners and feel into `src/brand.ts` first.
Then one scene file per idea in `src/scenes/`, registered in `src/Film.tsx`. Build the film's own picture
and its own transition before anything else, since the rest hangs on them.

To see how much craft one finished scene holds, read `examples/tallystick/README.md` and one scene it
points to (`scenes/Homework.tsx` is short). Do not copy how that film looks: its ice pops and drips
belong to that product.

Look at stills constantly. A scene is not written until you have seen it.

### 5. Write the sound

Read `references/sound.md`. `scripts/audio.mjs` is a score: music that follows the story's arc, in a key
and at a tempo chosen for this product, plus one sound effect for each thing that visibly happens, placed
on the frame it happens. All of it is synthesized, so there is nothing to license.

### 6. Review the picture until it is right

Read `references/review.md`. This step is where most of the quality comes from, and it is the one most
tempting to cut short. Render contact sheets of every beat in every format, look at each frame as a
stranger would, write down what is wrong, fix it, and render again. Expect four to seven rounds: in a
trial, round one found ten defects, each of the next five found one or two, and the last real one (a
clock on screen that disagreed with a timer beside it) turned up in round six.

### 7. Record the voice

**If there is a key**, read `references/voice.md`. In short: list the voices, shortlist three that fit
the direction, and give the person the preview links to hear, because you cannot. If they cannot be
reached, choose by the written descriptions and say that you did. Audition one line before recording the
whole script. Record once. Keep every take.

```sh
node scripts/voice.mjs --voices
node scripts/voice.mjs --audition <id>,<id>,<id>
node scripts/voice.mjs --record <id>
```

The real voice is never timed like the estimate, so look at the `--cues` sheets again afterwards and
adjust each beat's `lead`, `tail` and `min` in the script. If the film came out too long or too short,
`--use <take> --speed 1.06` changes the pace without a new recording.

**If there is no key**, or the service refuses it, skip `references/voice.md`: the film is finished
without narration, and it is built to stand that way. Do not go looking for a key elsewhere on the
machine. What changes:

- The script stays, in full. Its estimated word times are the film's clock, and it is ready for a voice.
- Nobody is reading aloud, so the words on screen need more time. Give **each on-screen sentence its own
  beat**, because `lead`, `tail` and `min` act on whole beats and are now the only way to hold a line
  longer. About 2.5 seconds for a short line and 3.5 to 4.5 for two lines. Expect film seconds to be
  about words ÷ 1.6.
- The music plays at full level and carries more of the feeling, so give the score more shape.
- No captions file is written: the headlines already are the captions.
- The hand-over says there is no narration and why, and gives the two commands that add it later
  (put the key in a git-ignored `.env`, then `node scripts/voice.mjs --record <id>`, then stills again).

### 8. Render, check, hand over

```sh
node scripts/film.mjs       # every format, loudness, captions, a cover image per format
node scripts/check.mjs      # voice in sync, voice above music, loudness, size, color format
```

Fix whatever `check.mjs` lists and render again. Then look at stills once more from the final timings,
and do one last read of every string on screen and every number against the product's own files: this is
where a misquote or two numbers that disagree get caught.

Hand over with the facts a person needs before posting, in this shape:

- What was made: each file in `out/`, its size in pixels and its length, and which one to post where.
- The direction in two lines: the picture, the voice (by name, or "no narration" and why), the feel.
- What was checked and how: rounds of stills in each format, sync, loudness numbers.
- **What only they can judge.** Say directly that you cannot hear and that they should listen once before
  posting: how the voice says the product's name, the pace, the music level, any sound that irritates.
  And that they should watch it once at full speed, because you have only seen stills.
- Limits and duties: credits left if known, a credit line the voice plan requires, the Remotion licence
  sentence, anything on screen that is illustrative and not real.
- The choices you made alone, each easy to reverse.
- That nothing was committed or posted. Do either only when asked.

## Working while the person is away

People start this and leave. Keep going: make the choices, write down the ones they might want to
reverse, and finish. Stop only for what is truly theirs:

- A voice service that refuses the key (blocked account, no credits). Finish the film without narration
  and tell them exactly what the service said.
- Spending that was not expected: a second and third full recording on a free plan, for instance. One
  audition and one full take are within what they asked for.
- Publishing, committing, or pushing anything.

## Changing a film later

- **New words:** edit `src/script.ts`, `--estimate` to see the picture, then record again (the old take
  no longer matches, and `--use` warns when that is so).
- **Faster or slower:** `node scripts/voice.mjs --use <take> --speed 1.06`. Pitch stays the same. Beyond
  about 0.93 to 1.10 it starts to sound processed; trim `tail` values or cut a line instead.
- **Another voice:** `--record <other id>`; both takes are kept, and `--use` switches between them.
- **Another format:** add it to `formats` in `src/script.ts`, then review every scene in it. A format that
  was not looked at is not finished.

## Where things are

| In the skill | What it is for |
| --- | --- |
| `scripts/new-film.mjs` | Starts a film folder from the template |
| `assets/template/` | The engine: timeline, motion helpers, voice, sound, review and render scripts |
| `references/brand.md` | Reading a product and turning it into picture, motion, voice and music choices |
| `references/story.md` | Structure, word budget, writing for the ear, honest claims |
| `references/motion.md` | How things move, laying out for several formats, Remotion traps |
| `references/sound.md` | The synthesizer kit, scoring a story, effects, levels |
| `references/voice.md` | Choosing, auditioning and recording a voice; credits; what to do when it fails |
| `references/review.md` | The review loop, the defect list, the final checks |
| `examples/tallystick/` | The source of a finished film, to read for craft and not to copy |

| In a film folder | What it holds |
| --- | --- |
| `src/script.ts` | The narration, beat by beat, with each beat's breathing room; output names and formats |
| `src/brand.ts` | The palette, the role each color plays, faces, corners, easing curve, motion feel |
| `src/timeline.ts` | Turns word times into frames: `parts`, `cue()`, `after()`, `inside()`, `WIPE`, sound levels |
| `src/motion.tsx`, `src/parts.tsx` | Springs, text that rises, wipes, typed text, rolling digits |
| `src/scenes/` | One file per scene |
| `scripts/audio.mjs` | The score; `scripts/kit.mjs` is the instrument set |
| `scripts/stills.mjs` | Contact sheets, beat frame numbers, full-size frames |
| `voice/` | Every recorded take, with its word times |
| `out/` | The finished films, captions and cover images |

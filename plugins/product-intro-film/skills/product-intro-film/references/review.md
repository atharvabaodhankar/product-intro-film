# Reviewing the film

The first complete build of a film is never good. It has the right ideas and a dozen things wrong with
it, and whoever built it cannot see most of them, because they know what each frame is supposed to be.
The quality of the finished film is decided here, by how many times you look and how honestly.

## Contents

- The loop
- How to look at a frame
- The defect list
- Transitions
- After the real voice arrives
- The final checks
- What cannot be checked by you
- Practical traps

## The loop

```sh
node scripts/stills.mjs Wide --cues      # frame 0, then three frames per beat: after the voice starts, middle, end
node scripts/stills.mjs Tall --cues
```

Each run writes contact sheets to `out/stills/` (named by format, so wide and tall never overwrite each
other) and prints which frames are on each, left to right, top to bottom. Open every sheet and read it.
Then:

1. Write down every defect you see, by beat and format. Do not fix as you go: see the whole film first.
2. Fix them.
3. Render the sheets again and check that each fix worked and broke nothing next to it.
4. Repeat until a full pass finds nothing. Expect three to five passes.

Other ways to look:

| | |
| --- | --- |
| `node scripts/stills.mjs --beats` | Prints each beat's first frame, voice frame and last frame. No rendering. |
| `... Wide --wipes` | Four frames at the start of every beat: the scene changes |
| `... Wide --around 512,940` | Fourteen frames in a row around each frame, to study one move |
| `... Wide --full 512` | One frame at full size, optionally `--crop left,top,width,height` |
| `... Wide --every 30` | An even walk through the whole film |
| `... Wide reveal=540,548,556` | A named sheet of chosen frames |

Several of these can go in one command, which is quicker than several commands.

**Sheets lie about size.** Every frame on a sheet is 640 pixels wide, so a wide frame is shrunk three
times and a tall one less than two. The same label looks fine on the tall sheet and is too small in the
wide film. Judge text size, alignment to a margin, hairlines and half-finished moves with `--full`.

Run one stills command at a time. Two at once share a build cache and corrupt it.

## How to look at a frame

Look at each frame as someone who has never heard of the product and is scrolling past on a phone.

- **Where does the eye go first?** There should be one answer. If there are two, one of them is wrong.
- **Could I read it at arm's length?** The sheet shows frames small; that is close to how a phone shows
  them. If text is hard to read on the sheet, it is too small in the film.
- **If the film paused here, would this look designed?** Margins even, things aligned to each other,
  nothing touching an edge, nothing nearly-but-not-quite centered.
- **Does it look like this product?** Hold the frame next to the product's site in your mind. Same
  colors, same type, same corners.
- **Does the headline match what is being said at this moment?**

## The defect list

Every one of these has turned up in a real first build. Look for each on every pass.

**Text**
- A line that is on screen too briefly to read (see reading time in `references/motion.md`). The most
  common defect of all. Check the frame numbers on the sheet: how many frames does this line get?
- Text wrapping where it was not told to, or a file name or address breaking across lines.
- Text overlapping an object, another line, or the edge of its card.
- Text too small in the tall format.
- A descender or tall letter cut off by its mask.
- Two headlines on screen at once because the first never left.

**Objects**
- Things overlapping that should not: a card sitting on the object it describes, a label under a shape.
- The main object too small. In a first build it nearly always is; make it bigger than feels safe.
- Something left behind after a cut: a sliver of an element that "left" but never reached zero.
- An object crossing the headline on its way in or out.
- A highlight or decoration that reads as a mistake (a stray wedge, a line that does not line up).

**Frames**
- **The first frame is blank or nearly blank.** It is the still every feed shows. It needs the hook's
  object in place and should be followed by a headline within a second.
- An empty frame in the middle: a beat where everything has left and nothing has arrived.
- A frame so full that nothing leads.
- The last frame missing the name or the address.

**Facts on screen**
- Numbers that disagree with each other: a clock that stays at 03:12 while a timer beside it counts five
  minutes; a count that says 40 next to 38 things. People in the trade catch these first.
- A value that differs from the product's own example or docs, or a quote of the site that is not exact.
- A digit or word caught half-rolled for the whole time it is held.

**Formats**
- The tall layout overflowing the sides, or with a large dead band top or bottom.
- Side-by-side things that should have been stacked in tall.
- Code or an address that fits in wide and is cut off in tall.

**Consistency**
- A color that is not from the brand, a corner radius different from its neighbours, a third typeface.
- Something the brand forbids: a fill in an outline brand, two accent elements at once, a bounce.
- The same thing drawn two ways in two scenes.
- Different margins scene to scene.

## Transitions

The `--cues` sheets do not show a wipe working. Look at them all at once, then closely at any that look
wrong:

```sh
node scripts/stills.mjs Wide --wipes
node scripts/stills.mjs Wide --around 540,1120      # frames from --beats, plus about 10
```

On a `--wipes` sheet, a beat that begins a new scene shows its transition. A beat inside a scene shows
one headline leaving while the next arrives: a nearly empty headline area with a sliver of text is
normal there and not a defect. Check: the old scene is still there under the wipe until it is covered
(not gone early, leaving the ground showing); the new scene's content does not appear before the wipe
reaches it; nothing from the old scene pokes through after; the edge is clean.

## After the real voice arrives

The estimate is close but never the same. Lines get longer and shorter; a pause moves. After `--record`:

1. Run the `--cues` sheets again for every format and do a full pass.
2. Look for lines now held too briefly, and gaps where the picture waits for the voice.
3. Tune `lead`, `tail` and `min` per beat in `src/script.ts`. This is free and instant.
4. If the whole film is long, `--use <take> --speed` before cutting anything.

## The final checks

```sh
node scripts/film.mjs
node scripts/check.mjs
```

`check.mjs` exits with an error and a list if anything measurable is wrong:

- Each spoken line starts within about two frames of where the picture expects it.
- Each line can be found clearly in the mix (nothing as loud as the voice on top of it).
- The pauses between lines are quieter than the speech by a sensible amount: the music is under the
  voice, and has not vanished.
- Loudness is about -16 LUFS and peaks are under -1 dB.
- Each file has the size it should, the length of the timeline, and the color format (yuv420p, bt709)
  that keeps flat brand colors the same on every player.

Then, from the final timings, one last `--cues` pass in each format, and open the cover images
(`out/thumbnail.png` and one per other format, such as `thumbnail-4x5.png`): each should make sense
alone. Choose the frame with `film.thumbnail` in `src/script.ts`. If there is narration, read
`out/<slug>.srt` once for wrong breaks.

Last, read every string and number on screen against the product's own files, and re-read the claims in
the film folder's README the same way. Late edits are where a misquote slips in.

Finish with the project's own lint and type checks if the film lives in a repository that has them:
`npx --no-install tsc --noEmit` in the film folder at least.

## What cannot be checked by you

Say these in the hand-over, as things for the person to do:

- **Listen once, all the way through.** Especially: how the voice says the product's name; whether the
  pace feels rushed or slow; whether the music is too loud or too quiet under the voice; whether any
  sound effect is irritating.
- **Watch it once at full speed.** Stills show layout and timing but not how movement feels. A draft
  render (`node scripts/film.mjs --draft`) is quick if they want an early look.

## Practical traps

- **Two renders at once** corrupt the bundler's cache. If a render fails with a strange module error,
  delete `node_modules/.cache` in the film folder and run one thing at a time.
- **Long commands:** a full render of two formats takes several minutes. Run it in the background and
  write the guides or the hand-over meanwhile; do not start other heavy work on the machine.
- **Frames pulled out of the finished file with ffmpeg** can look slightly shifted in hue. That is the
  extraction, not the film; trust the stills and the file's reported color format.
- **The bundled ffmpeg is small.** It has no equaliser, no compressor and no filter for tiling images;
  the scripts work around that (sheets are joined with `sharp`, limiting is done in Node). If you need
  another filter, check `ffmpeg -filters` first.
- **Folders synced to a cloud drive** (OneDrive, Dropbox, iCloud) make installs and renders slower and
  occasionally lock files. If a write fails oddly, wait a moment and try again.
- **Do not deliver a draft.** Files ending in `-draft.mp4` are half size.

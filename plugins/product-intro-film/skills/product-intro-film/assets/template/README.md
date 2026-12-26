# Product intro film

A short film about the product, made in code with [Remotion](https://www.remotion.dev).

## Direction

<!-- Fill in before building. Five decisions, each with where in the product it came from. -->

1. **The sentence** a viewer should be able to repeat:
2. **The picture** the film is built around:
3. **The personality**, in three words, and how that moves:
4. **The voice:**
5. **The music:**

## Make it

```sh
npm install
node scripts/voice.mjs --estimate     # or --record <voice id>, see scripts/voice.mjs
node scripts/film.mjs                 # sound, every format, loudness, captions, cover image
node scripts/check.mjs                # sync, levels, loudness, size and color format
```

The results land in `out/`. `npm run studio` opens the film in a browser to scrub through.
Narration needs an ElevenLabs key as `ELEVENLABS_API_KEY` in a git-ignored `.env` file here or above.

## How it is put together

- `src/script.ts` is the narration, one entry per beat, with each beat's breathing room.
- `scripts/voice.mjs` speaks it and saves when each word starts, or estimates the timings with no voice.
- `src/timeline.ts` turns those timings into frames. Every scene and every sound reads from it, so
  picture, voice and sound stay together when the narration changes.
- `src/brand.ts` holds the product's colors, faces and feel; `src/scenes/` holds the scenes.
- `scripts/audio.mjs` is the score: music and sound effects synthesized in code, so there is nothing to license.
- `voice/` keeps every recorded take. `node scripts/voice.mjs --use <take> --speed 1.05` re-times one for free.

# Product Intro Film

Makes a one-minute launch film for your product, entirely in code. Claude reads your site and code, writes
the script, animates it, scores it and renders the finished video. The colors, type, shapes, motion, music
and voice are worked out from your product, so the film looks like yours.

Watch the demo, a 64-second film for Tallystick:
https://github.com/atharvabaodhankar/product-intro-film

## Install

```
/plugin install product-intro-film --marketplace atharvabaodhankar/product-intro-film
```

## Use

Open your product's folder in Claude Code and ask:

> Make a one-minute intro video for this product. I'll post it on LinkedIn.

You can also ask for changes later: a different voice, a shorter cut, a vertical version, one scene redone.

You get the film in 16:9 and 4:5, a cover image for each, captions when it is narrated, and a `video/`
folder with the full source, kept separate from your product's build.

## What you need

- Claude Code on a computer with Node 22.18 or newer.
- For narration, your own ElevenLabs API key. Without one the film has music, effects and words on screen.

## What it installs and contacts

- **Packages:** Claude runs `npm install` inside the new film folder. It installs Remotion, React and
  sharp, at exact versions. The first render also downloads a browser of about 130 MB.
- **ElevenLabs, only for narration:** the voice script reads `ELEVENLABS_API_KEY` from your environment, or
  from a `.env` file in the film folder or up to three folders above it. It sends the key and the narration
  text to `api.elevenlabs.io` and nowhere else.
- **Google Fonts:** typefaces are fetched while rendering.

The author receives none of your data. Privacy:
https://github.com/atharvabaodhankar/product-intro-film/blob/main/PRIVACY.md

## Good to know

- Claude checks the sound by measuring it and cannot hear it. Listen once before you post.
- A film takes a while: a test film without narration took about 35 minutes and 210,000 tokens.
- Remotion is free for individuals and companies of up to three people. Larger companies need a licence.
- ElevenLabs' free plan requires credit and does not include a commercial licence.

The plugin is MIT licensed.

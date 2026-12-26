# Product intro film

A [Claude Code](https://code.claude.com) skill that makes a one-minute launch film for your product.
Claude reads your site and code, then writes the script, animates it, scores it and renders the finished
video. Everything is made in code, so any word, color or cut can be changed later.

[![Watch the demo film](demo/thumbnail.png)](demo/tallystick-intro.mp4)

*Click the picture for the demo: a 64-second film for [Tallystick](https://tallystick.baodhankar.com).
Voice by [elevenlabs.io](https://elevenlabs.io).*

## Install

In Claude Code:

```
/plugin marketplace add atharvabaodhankar/product-intro-film
/plugin install product-intro-film@atharvabaodhankar
```

Or copy `plugins/product-intro-film/skills/product-intro-film` into `~/.claude/skills/`.

## Use

Open your product's folder in Claude Code and ask:

> Make a one-minute intro video for this product. I'll post it on LinkedIn.

You can also ask for changes to a film it made: a different voice, a shorter cut, a vertical version, one
scene redone.

## What you get

- The film in 16:9 and 4:5, with a cover image for each
- Captions, when the film is narrated
- A `video/` folder in your project with the full source, separate from your product's build

The look is worked out for each product. Colors, type, shapes, motion, music and voice all come from what
Claude finds in yours.

## What you need

- Node 22.18 or newer. The first render also downloads a browser of about 130 MB.
- For narration, an [ElevenLabs](https://elevenlabs.io) API key in a `.env` file, as `ELEVENLABS_API_KEY`.
  Without one you still get a film, with music, effects and words on screen.

A film takes a while: a test film without narration took about 35 minutes and 210,000 tokens.

## Good to know

- **Listen before you post.** Claude checks sound by measuring it. It cannot hear it.
- 9:16 and using your own recorded voice are supported in the instructions but have not been tried on a
  full film yet.

## Privacy

The plugin runs on your computer and its author receives none of your data. [PRIVACY.md](PRIVACY.md) lists
what it reads and which services it contacts.

## Licences

The skill is [MIT](LICENSE). Two things it relies on have their own terms:

- [Remotion](https://remotion.dev/license) is free for individuals and for companies of up to three
  people. Larger companies need a company licence.
- ElevenLabs' free plan requires you to credit elevenlabs.io and does not include a commercial licence.

Tallystick's name, logo and film are here as an example and are not covered by the MIT licence.

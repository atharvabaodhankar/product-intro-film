# Privacy

*Last updated: 26 December 2026*

The product-intro-film plugin runs on your computer. It has no server of its own, and its author does not
receive or store any of your data.

## What it reads

- **Your product:** Claude reads your project's files and website to learn its words, colors and type.
  Claude handles that under your own agreement with Anthropic.
- **Your ElevenLabs key, if you want narration:** the voice script looks for `ELEVENLABS_API_KEY` (or
  `ELEVENLABS_KEY`, `ELEVEN_API_KEY`, `XI_API_KEY`) in your environment, then in `.env.local` and `.env` in
  the film folder and up to three folders above it. It uses only that value, and does not print it or save
  it anywhere.

## What leaves your computer

| Where | What | When |
| --- | --- | --- |
| `api.elevenlabs.io` | Your key, the narration text and the voice settings | Only when you use narration. [Their privacy policy](https://elevenlabs.io/privacy-policy) applies |
| npm | Requests for the packages the film needs | When the film folder is installed |
| Remotion's browser download | A request for the browser that draws the frames | The first render |
| Google Fonts | Requests for the typefaces the film uses | While rendering |

## What is kept

The film, its source and any voice recordings stay in the film folder in your project until you delete
them. The plugin does not set a time limit on them.

## Questions

Open an issue at https://github.com/atharvabaodhankar/product-intro-film/issues.

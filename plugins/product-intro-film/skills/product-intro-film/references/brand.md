# Reading the product, and turning it into a film

A film looks generic when its choices came from the film-maker's habits. It looks like the product when
each choice can be traced to something in the product. This page is about finding those things and
carrying them over.

## Contents

- Where to look
- What to write down
- Color
- Type
- Shape
- The picture
- Personality into motion
- Personality into voice
- Personality into music
- The marks of a generic film
- Honesty

## Where to look

Spend real time here before writing anything. In rough order of value:

1. **The landing page's words.** The headline, the subhead, the three or four section titles. This is the
   product explaining itself after many rewrites. Note the exact verbs and nouns it uses for what it does.
2. **A brand or design document**, if there is one: `docs/brand*`, `BRAND.md`, `design/`, a Storybook, a
   tokens file. Read all of it. It often says what the product must never claim or never look like.
3. **The style source.** CSS variables (`:root { --`), a Tailwind config or `@theme` block, a theme file,
   design tokens in JSON. Take the real color values and names, the font families and weights, the radius
   and shadow values.
4. **The logo file**, as SVG if it exists. Its paths can be drawn in the film exactly; its shapes are the
   best source for a transition.
5. **The product running.** Start it if you can, or read the screenshots in the README, the end-to-end
   tests and the main page component. You are looking for the one screen or object a user would recognise.
6. **The README and docs**, for what it does precisely, the real command or API call, real example values.

If the product is only a URL, fetch the page and read its HTML and CSS the same way.

When the brand is thin (a default template, no logo, system fonts), do not invent a rich one. Use what is
there, restrained: its one accent color, a neutral ground, one good typeface close to what the site uses,
and let the picture and the writing carry the film. Tell the person the brand gave you little to work
from, since that is useful for them to know.

## What to write down

Before building, have these in `src/brand.ts` and the film's README:

- Four to eight colors under the names the product uses (`P` in `src/brand.ts`), and the role each
  plays in the film (`C`, below).
- What the product's guidelines forbid: fills, shadows, gradients, bounce, more than one accent at a time.
- The display face, the text face, and a code face if code appears.
- Corner roundness, whether shapes are filled or outlined, and whether the product is flat or uses
  shadows or gradients.
- The picture (below).
- Three personality words, and the motion, voice and music they lead to.
- The things the product says it is not, and the words it avoids.

## Color

`src/brand.ts` holds two lists. `P` is the product's palette under its own names (Night, Bone, Signal).
`C` gives each color a job in the film by pointing a role at a palette entry. The helpers and scenes use
the roles, so the film stays consistent and nothing breaks when a palette name changes. Give each color a
job and keep it to that job for the whole film:

- **Ground**: what most scenes sit on. Usually the site's page background.
- **Ink**: text on the ground.
- **Accent**: the one color that means the product. Used for the turn, the close, and the thing the eye
  should find. If everything is the accent, nothing is.
- **Dark** (or the inverse ground): for the problem, for code, for contrast between scenes.
- **Signal colors**: good and bad, only if the story needs a right and a wrong.

Change the ground between scenes to give the film a rhythm: a film that stays on one background for a
minute feels like one long slide. Three or four grounds, returning, is plenty.

Use the product's exact values. Check text against its ground: body text needs clear contrast on a phone
in daylight, so if the brand's pairing is weak, use its darkest ink there.

If the product is flat, stay flat. If it uses gradients or glow, use them the way it does. Do not add
depth effects the product does not have.

Some brands ration the accent: one accent element on screen at a time, used only for the thing that
matters. Keep that rule in every frame of the film. It is usually the most recognisable thing about them.

## Type

Use the product's own faces. The template loads Google Fonts through `@remotion/google-fonts/<Name>`
(the import name is the family in PascalCase: `SpaceGrotesk`, `DMMono`, `BagelFatOne`). Load only the
weights the film uses.

A face that is not on Google Fonts: put the font file in `public/` and load it with `@remotion/fonts`
(`loadFont({ family, url: staticFile('x.woff2'), weight })`), after adding that package at the same
version as the other Remotion packages. Use a font file only if the product's repository already ships
it, which shows they hold a licence for it.

A variable face (one with an optical-size or width axis, like Fraunces) is loaded with
`loadVariableFont` from the same import, where the package offers it; check the package's types for the
face you need.

Keep to two families plus an optional code face. The display face carries the headlines and the name;
the text face carries everything small.

## Shape

Look at the product's buttons, cards and inputs. How round are the corners: a share of the height, or a
fixed few pixels? Are shapes filled, or drawn with hairline outlines? Is there a shadow, and is it soft
and grey or hard and colored? Carry exactly that into every shape in the film. `corner(side)` in
`src/brand.ts` returns the radius for a shape: a share of its side for proportional corners, or a fixed
value for a product that says "4px" (multiply a site's pixel values by about three for video, since a
frame is seen much smaller than a browser window).

**When the product forbids what the template offers, the product wins.** The template's `Wipe`, `Pill`
and `Iris` are filled shapes. A brand that says "nothing is filled that can be outlined" gets a film of
lines: outlined panels, hairlines, labels with no background, and a transition made of a line or a rising
level instead of a block of color. Delete the helpers you cannot use and draw the product's own. A film
that keeps a filled pill in an outline brand is a re-skinned template, and people who know the brand
will see it at once.

## The picture

Every good short film has one picture you remember. Find the one this product already owns:

- **Its name made literal.** A product called Tallystick about matching halves; one called Harbor about
  ships coming in safely. Names are usually chosen for a reason: use the reason.
- **Its logo, taken apart.** A logo of two halves can split; a logo with a dot can open into a scene.
- **Its central object.** The one thing users handle: a card, a cell, a timeline, a diff, a map pin.
- **Its own metaphor.** The words the product uses for what it does ("freeze", "pipeline", "inbox zero")
  point straight at a picture.

Then make that picture do the explaining. It appears early, it changes as the voice explains, and the
ending is the same picture in its final state. One object carried through the film is worth more than
ten clever separate scenes, because the viewer never has to work out what they are looking at now.

Also turn it into the film's own transition: the shape that wipes one scene into the next. The template's
`Wipe` and `Iris` are deliberately plain. See `Drip` in `examples/tallystick/parts.tsx` for a wipe drawn
from a product's picture, then draw this product's.

Show real things on screen: the real API route, a real fingerprint computed from the example shown, the
product's real interface words. People in the field will pause and read, and a made-up value that cannot
be right costs their trust.

## Personality into motion

Choose three words for how the product behaves (not how you would like the film to feel). Then:

| If the product is | Pace | Bounce | Arrivals | Transitions | Stillness |
| --- | --- | --- | --- | --- | --- |
| Playful, friendly, warm | 1.0 | 0.8 to 1.2 | Pop in, small overshoot, slight tilt | Drawn from its shapes, lively | Things idle gently |
| Calm, careful, trustworthy | 1.1 to 1.2 | 0 to 0.3 | Rise and settle, no overshoot | Straight, slow, few | Long holds, little idle |
| Sharp, technical, fast | 0.85 to 0.95 | 0 to 0.2 | Snap into grid positions | Hard cuts and quick wipes | Still, precise |
| Premium, quiet, confident | 1.15 to 1.3 | 0 | Slow reveals, large type, lots of space | Almost none: cuts on black or ground | Very long holds |
| Bold, loud, young | 0.9 | 0.6 to 1.0 | Big scale changes, full-frame type | Full-frame color hits | Short holds |

`feel.pace` and `feel.bounce` in `src/brand.ts` bend every spring in the film, so set them first and the
whole film moves in character. If the product's CSS has its own easing curve (a `cubic-bezier` in its
transitions), put it in `curve`: `ease()` then moves things exactly the way the product's interface does,
and for a product whose guidelines say things slide and settle, use `ease()` in place of springs
throughout. Money, health, security and legal products should not bounce at all: a
wobble reads as unreliable.

Density follows the same line: a playful product can have four things on screen; a premium one, one.

## Personality into voice

Write the voice brief as you would for an actor: age range, warmth, pace, and the one thing to avoid.

| If the product is | Look for a voice described as | Stay away from |
| --- | --- | --- |
| Playful, friendly | Warm, light, natural, a smile in it, conversational | Hyped, "enthusiastic", cartoon |
| Calm, trustworthy | Steady, mature, reassuring, unhurried | Sleepy, monotone; also salesy |
| Technical | Clear, dry, intelligent, matter-of-fact | Excited; a trailer voice |
| Premium | Low, slow, few words, close to the microphone | Anything bright or fast |
| Bold, young | Energetic but real, like a person and not an advert | Announcer voices |

One rule holds for all of them: avoid the voices everyone has heard on a thousand short videos, the ones
labelled for social media or described as hyped or energetic narrators. The moment a viewer recognises
"the AI reel voice", the film is a reel. The people who ask for this skill mind that very much.

The accent should suit where the product's users are, and the person's own preference if they have one.

## Personality into music

| If the product is | Tempo | Key | Lead sound | Drums |
| --- | --- | --- | --- | --- |
| Playful, friendly | 96 to 110 | Major (D, G, A) | Marimba pluck, bells | Light: kick, shaker |
| Calm, trustworthy | 70 to 88 | Major, or minor that resolves | Soft keys, pads | None, or a soft kick |
| Technical | 100 to 120 | Minor (A, E, D) | Short plucks, ticks, pulses | Tight kick and ticks |
| Premium | 60 to 76 | Either, with long chords | Pads and single keys | None |
| Bold, young | 110 to 126 | Major | Plucks, strong bass | Kick on every beat |

`references/sound.md` turns this into a score.

## The marks of a generic film

If any of these are in the film and you cannot say which part of the product put them there, take them
out:

- A purple-to-blue gradient, glowing blobs, frosted glass panels, floating particles.
- A laptop or phone mock-up with a blurry interface inside it.
- Things fading in and out, everywhere.
- Every line of text typing itself.
- Icons from a stock set standing in for ideas.
- Words like "revolutionary", "seamless", "powerful", "next-generation", "AI-powered" on screen.
- Stock upbeat corporate music; the reel-narrator voice.
- A new visual idea in every scene, with nothing carried from one to the next.
- A logo sting that looks like every other logo sting.

## Honesty

The film may promise only what the product does. Find the product's own most careful statement of what it
does (often in the docs or the brand document, not the headline) and do not go past it. If a scene uses an
invented example (a made-up invoice, a sample customer), it is an illustration: keep it plausible, never
present it as a real customer or a real event, and say in the hand-over that it is illustrative. Do not
show other companies' logos, real people's names, or figures the product has not published.

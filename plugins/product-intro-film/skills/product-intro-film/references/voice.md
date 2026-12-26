# The voice

The voice is the part of the film people react to most strongly, and the part you cannot judge. A wrong
voice makes a careful film feel like a cheap reel within two seconds. So the method here is: choose with
care from what you can read, let the person's ears decide wherever possible, spend few credits, and keep
everything you record.

## Contents

- The order of work
- Choosing a voice you cannot hear
- Auditions
- Recording
- Settings
- The product's name and other words it says wrong
- Credits and plan limits
- When the service refuses
- No key at all
- A human recording
- What is sent where

This page is for when there is a key. With no key, or a key the service refuses, the film is finished
without narration: what changes is listed in step 7 of SKILL.md, and none of this page is needed.

## The order of work

1. Build the whole film on `--estimate`. The script changes while scenes are built, and every change
   after recording costs a new recording.
2. `node scripts/voice.mjs --credits` to see what is left (some keys are not allowed to ask; then find
   out by what the service says when you record).
3. `--voices`, shortlist three, send the person the preview links.
4. `--audition` the shortlist on one line. Send the person the files.
5. `--record` the choice, once.
6. Re-check the picture against the real timings, tune `lead`, `tail`, `min`, and use `--use ... --speed`
   if the length needs to move.

When the person is away, do steps 1 to 6 with your own choice at steps 3 and 4, record one take, and say
clearly in the hand-over that the voice was chosen from its written description and has not been heard.

## Choosing a voice you cannot hear

`node scripts/voice.mjs --voices` prints every voice the key can use: name, labels (gender, age, accent,
a describing word, the use it was made for), a sentence of description, and a link to a sample.

Start from the voice brief in the direction (see the table in `references/brand.md`). Then:

- **Rule out** voices made for social media, and voices described as hyped, energetic, enthusiastic,
  sassy, intense or "announcer", unless the brand truly is that. These are the voices on thousands of
  short videos; viewers recognise them instantly, and the person who asked for this film has very likely
  been burned by one before.
- **Look for** the words in the brief: warm, natural, calm, clear, conversational, velvety, steady,
  mature, soft. Voices made for narration, conversation or education usually sit closer to a real person
  talking than voices made for advertising or entertainment.
- **Accent and age** should suit the product's users and anything the person has said about it.
- Pick three that differ in a way that matters (say, a warm woman, a calm man, a brighter younger
  voice), so the person's choice tells you something.

Send the three preview links with one line each on why it fits. Previews are free to play.

## Auditions

A preview says how a voice sounds reading its own sample. An audition says how it sounds saying *this
product's name and line*.

```sh
node scripts/voice.mjs --audition <id>,<id>,<id>
node scripts/voice.mjs --audition <id> --line "This is Tallystick. Blockchain proof, without the blockchain part."
```

By default it speaks the last beat, where the name is said. Each audition costs about one credit per
character, so one short line in three voices is roughly 150 credits. The files land in
`voice/auditions/`, named by voice id. Tell the person where they are and which is which.

If the person is away, one audition of your first choice is still worth its cost, because the returned
timings show how long the name takes to say (a name that takes a tenth of a second has been swallowed;
one that takes over a second has been spelled out).

## Recording

```sh
node scripts/voice.mjs --record <id>
node scripts/voice.mjs --record <id> --speed 1.08 --name warm-take
```

The whole script goes in one request. That keeps one mood from the first line to the last, where
recording beat by beat gives eleven slightly different people. The service returns the time of every
character; the script turns those into word times, checks that the characters returned are exactly the
characters sent, and saves:

- `voice/take-N.mp3` and `voice/take-N.json` (the take and its word times; never overwritten),
- `public/voice.wav` and `public/voice-level.wav` (what the film plays),
- `src/voice-data.ts` (what the timeline reads).

`--use <take>` switches back to any kept take. `--use <take> --speed 1.07` plays it 7% faster at the same
pitch and moves every word time to match. That is how a film gets from 67 seconds to 64 without spending
anything.

## Settings

- `--model`: defaults to `eleven_v4`. `--models` lists what the key can use, if the key is allowed to
  ask. Use the newest general model unless the person names one.
- `--speed`: 0.7 to 1.2, applied by the voice itself. Synthetic narration tends to run slow and even;
  1.05 to 1.12 often sounds more like a person who knows what they are saying. Start at 1.0 on a first
  take unless the estimate says the film will run long.
- `--stability`: 0 to 1. Lower is more expressive and less predictable; higher is steadier and flatter.
  Leave it unset unless the person says a take sounds flat (lower it) or erratic (raise it).

Do not chase a perfect take by recording again and again. Each one costs the same, and you cannot hear
the difference. Change something specific for a stated reason, or stop.

## The product's name and other words it says wrong

Invented names are where synthetic voices fail. Use the `say` field of a beat to give the voice a
spelling it can read, while the captions keep the real one:

```ts
{ id: 'name', text: 'This is Tallystick.', say: 'This is Tally Stick.' }
```

Other spellings to try: a hyphen (`Tally-stick`), a respelling by sound (`Tallee-stick`), capitals for
letters said one by one (`A P I`). `cue()` words come from `say`, so `cue('name', 'tally')` in that
example. Keep the number of sentences in `say` and `text` the same, so captions stay in step.

You cannot tell whether the name came out right. Ask the person to check exactly that when they listen.

## Credits and plan limits

- Speech costs about one credit per character. A one-minute script is 550 to 700 characters. The script
  prints the real cost after each call when the service reports it.
- A free plan has had 10,000 credits a month, only the built-in voices through the API, no commercial
  licence, and a duty to credit elevenlabs.io wherever the result is published. Plans change: tell the
  person these as things to confirm on the pricing page, and always mention the credit line if the key
  is on a free plan.
- Budget for a film: one or two auditions and one full take, under 1,000 credits. If a second full take
  is needed for a good reason, say why before spending it when credits are short.

## When the service refuses

The script explains the common refusals in plain words. What to do:

- **`detected_unusual_activity`**: free use has been switched off for this key or network, usually
  because of a VPN or several free accounts on one network. Nothing you can do changes it. Tell the
  person what it said; they can turn off the VPN or use another key. Do not retry in a loop.
- **`quota_exceeded`**: not enough credits. The message says how many are left. Use a kept take, or wait.
- **`missing_permissions`**: the key was made without that permission (listing models, reading the
  account). Recording may still work; try it.
- **The characters returned do not match the text**: the model rewrote the text (numbers, symbols).
  Spell those out in `say` and record again.

In every case, finish the film without narration and hand it over that way, with the exact message from
the service. The film is built to stand without a voice: the headlines tell the story and the music
plays at full level. Leave the estimated timings in place so the voice can be added later by one command.

## No key at all

`--estimate` is the whole voice step; see step 7 of SKILL.md for what a film without narration needs.
Never search the machine for a key that was not offered for this project.

## A human recording

A real person reading the script is better than any synthetic voice, and some people will want to record
their own. The film needs the audio and the time of each word. This route is not built into the scripts
and had not been tried when this was written; the shape of it is: put the recording in `voice/`, get word
times from a speech recogniser that returns them (Remotion documents one in
`@remotion/install-whisper-cpp`), and write `voice/<name>.json` in the same shape as a recorded take
(look at one: `text` and `segments` with `id`, `text`, `start`, `end`, `words`). Then
`--use <name>` does the rest. Tell the person it is untested before starting on it.

## What is sent where

Only the narration text goes to the voice service. The key is read from the environment or a `.env` file
at or above the film folder (`ELEVENLABS_API_KEY` or `ELEVENLABS_KEY`), is sent only to
api.elevenlabs.io, and is never printed or written into the film folder. Check that the `.env` file is
ignored by git before anything is committed. Do not put the person's name, email or anything else about
them into any request.

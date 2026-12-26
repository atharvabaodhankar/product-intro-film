# The script

The script is the film. Motion and sound can lift a clear script; nothing can save a vague one.

## Contents

- How long
- The shape
- Writing for the ear
- Headlines for the muted viewer
- The first two seconds and the last five
- Claims
- Breathing room: `lead`, `tail`, `min`
- The shot list
- A worked example

## How long

About a minute, and under it is better. Feeds reward films people finish.

Measured on a real film: 121 words of narration made a 64-second film, with pauses, holds and a
three-second close. So plan on **film seconds = words ÷ 1.9**. For 60 seconds, write 110 to 115 words. For
45 seconds, 85. When the first draft has 180 words, the answer is to say less, not to speak faster.

`node scripts/voice.mjs --estimate` prints the word count and how long the film now runs, after every
change.

A film with no narration needs longer holds, because nobody is reading the words aloud: there, plan on
**words ÷ 1.6**, and give each on-screen sentence its own beat so its time can be set (see step 7 of
SKILL.md).

## The shape

Most products fit this shape. The seconds are a guide for a one-minute film.

| Beat | What happens | Seconds |
| --- | --- | --- |
| **Hook** | A small, concrete problem from the viewer's own day, shown with one object. Not the industry, not a statistic. | 0 to 7 |
| **The cost** | Why the usual way out is hard: the list of things you would have to do. Let it pile up. | 7 to 15 |
| **The turn** | Two or three words, alone, on the product's color. "Not anymore." "Until now." | 2 |
| **The name** | The product's name and what it is in one short line. | 3 |
| **How it works** | Three or four beats, each one step, all told through the film's one picture. | 20 to 25 |
| **The proof** | What happens when it matters: the moment the product catches, saves, matches, refuses. | 6 to 8 |
| **For builders** | Only if the audience builds things: the real command or API call, typed. | 6 to 8 |
| **The close** | The name again, the promise in one line, where to find it. Held. | 6 to 8 |

Not every product has a villain. Other shapes that work:

- **Before and after**: the same task twice, the slow way and then the product's way, side by side.
- **One zoom**: start on the smallest detail of the product and pull back until the whole thing is clear.
- **One day**: three moments in a user's day where the product quietly does its job.

Whatever the shape, each beat holds one idea and the film has one picture. When a beat needs "and also",
it is two beats, or one of the ideas should go.

## Writing for the ear

A listener cannot re-read. So:

- **Short sentences.** Twelve words is long. Many of the best lines are three to five.
- **One idea per sentence.** A full stop is a pause; use many.
- **Concrete nouns and plain verbs.** "A file can change. Just one number." beats "Documents are
  vulnerable to undetected modification."
- **The product's own words.** If the product says "freeze", the film says "freeze", never "anchor" or
  "notarize". Take the vocabulary from the landing page.
- **Say the name twice**: at the reveal and at the close. Not more.
- **Read it aloud**, or as near as you can: look for tongue-twisters, three stressed words in a row, and
  sentences that end on a weak word. End sentences on the word that matters.
- **Write numbers and symbols as they are said.** The `say` field of a beat holds what the voice reads
  when it differs from what the captions show: `text: 'One API call.'`, `say: 'One A P I call.'` if the
  voice gets it wrong.
- **No advert language.** Cut "revolutionary", "seamless", "effortless", "powerful", "simply", "imagine",
  "say goodbye to", "tired of...?". A person describing something they made does not talk like that.
- **Something repeatable at the end.** The last line is the one that gets quoted in the post's comments.

Punctuation shapes the delivery. A full stop gives a real pause. A comma gives a short one. A colon
before a definition works well. Ellipses and exclamation marks make synthetic voices act; avoid them.

## Headlines for the muted viewer

Most people in a feed watch with the sound off. Each beat therefore has a headline on screen that carries
the story alone. Write them with the script, not after:

- Six words or fewer. Often it is the narration's own sentence, when that is short enough.
- It appears on the word it shows and stays long enough to read twice.
- Read only the headlines, top to bottom. If the story is not clear, fix the headlines.

The film also ships captions (`out/<slug>.srt`), but captions are small and many players hide them. The
headlines are what a muted viewer actually reads.

## The first two seconds and the last five

**First.** A feed shows frame 0 as the still image before anyone plays, then autoplays muted. So the first
frame must already show something worth stopping for (never a blank ground), and a readable headline must
be on screen within the first second. Start in the middle of the problem. A calm brand still needs this:
its first frame can be quiet, but it should be large and specific (a time, a number, a sentence in the
display face that fills a third of the frame), not small and atmospheric.

**Last.** The close holds for about three seconds after the voice stops: name, one line, the address.
People decide in those seconds whether to click. Give the last beat a `tail` of 2.5 to 3.

## Claims

Check every sentence against what the product does today. Find the product's most careful description of
itself and stay inside it. If the product proves that a file existed by a date, the film does not say it
proves who wrote it. If a feature is planned, it is not in the film.

Leave out "the first", "the only", "the fastest" and every number you cannot point to a source for.

## Breathing room: `lead`, `tail`, `min`

Each beat in `src/script.ts` can carry three numbers, in seconds:

- `lead`: picture before the voice starts. Default 0.3. Use 0.6 to 1.0 when a new scene wipes in, so the
  wipe finishes before the voice speaks.
- `tail`: picture after the voice ends. Default 0.5. Use 0.9 to 1.4 after a moment the viewer should feel
  (a match, a result), and 2.5 to 3 at the close.
- `min`: the shortest the beat may be. For beats where the picture needs time the voice does not, like
  code being typed (about 6 seconds).

A beat with empty `text` and a `min` is a silent beat: picture and music only. One, after the turn or
before the close, can be the strongest moment in the film.

These numbers are where the film's rhythm is tuned after the real voice arrives, since a real voice
never matches the estimate.

## The shot list

Before building a scene, write for its beat, as a comment above the beat in `src/script.ts`:

- What is on screen when it starts, and what is carried in from the scene before.
- What moves, and on which spoken word.
- The headline.
- The sound.

Four lines a beat. It is quick, and it is the difference between a scene that was designed and one that
was improvised in JSX.

## A worked example

The script of the film in `examples/tallystick/` (121 words, 64 seconds). The product proves a file
existed by a date and has not changed, by putting its fingerprint on a blockchain; its brand is ice pops.

| Beat | Narration | Headline on screen |
| --- | --- | --- |
| hook | A file can change. Just one number. And later, nobody can tell which copy is the original. | A file can change. / Which one is the original? |
| cost | A blockchain can. But first you need a wallet, secret words, coins, a smart contract. | A blockchain can. (then the list piles up as chips) |
| turn | Not anymore. | Not anymore. |
| name | This is Tallystick. | (the logo) Freeze any file. Prove it never changed. |
| step | Pick a file, and we freeze it. | Pick a file. We freeze it. |
| step | Your file never leaves your device. Only its fingerprint does: a short code, made from everything in it. | Your file never leaves your device. / Only its fingerprint does. |
| step | Think of a twin ice pop. You keep one half. The other is frozen on a public blockchain, where nobody can change it. Not even us. | You keep one half. / The other is frozen on a public blockchain. / Nobody can change it. Not even us. |
| proof | Later, anyone can check a copy. Same file? The halves match. | Later, anyone can check a copy. / Same file? The halves match. |
| proof | Change one letter, and it melts. | Change one letter, and it melts. |
| builders | And if you write code, it's all one API call. | Blockchain is just an API now. |
| close | Tallystick. Blockchain proof, without the blockchain part. | (the name, huge) Blockchain proof, without the blockchain part. |

What to notice: the hook is one invoice with one number changing, not "data integrity"; the hard word
("blockchain") is introduced as the thing that is painful, then made to disappear; the whole middle is one
picture (a twin ice pop: you keep one half, the other is frozen); and the proof beat shows the picture
breaking, which explains the product better than any sentence.

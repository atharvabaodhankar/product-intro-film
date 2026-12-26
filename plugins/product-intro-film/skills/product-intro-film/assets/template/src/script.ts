/**
 * The film on one page: what is said, in what order, and how long each beat may breathe.
 * Scene lengths follow the voice, so changing a line here moves everything after it.
 */
export type Beat = {
  /** A short name. Scenes and sounds ask the timeline for this beat by its name. */
  id: string
  /** The words on the captions. Leave empty for a beat with no narration, and give it a `min`. */
  text: string
  /** What the voice is given to read, when it should differ from `text` (a name it says wrong, "API" as "A P I") */
  say?: string
  /** Seconds of picture before the voice starts. Default 0.3 */
  lead?: number
  /** Seconds of picture after the voice ends. Default 0.5 */
  tail?: number
  /** The shortest this beat may be, in seconds, whatever the voice does */
  min?: number
}

/** PLACEHOLDER SCRIPT: replace every line. See references/story.md in the skill. */
export const script: Beat[] = [
  { id: 'problem', text: 'Every team has this problem. And it costs them hours, every single week.', lead: 0.6, tail: 0.6 },
  { id: 'show', text: 'This is Your Product. It does the one thing that matters.', tail: 0.9 },
  { id: 'close', text: 'Your Product. One line that says it all.', lead: 1, tail: 2.8 },
]

export const film = {
  /** Used in the names of the files in out/ */
  slug: 'product-intro',
  /** The cover image, one per format: a frame that says what the film is about on its own. `plus` is frames after the word. */
  thumbnail: { beat: 'close', word: 'all', plus: 30 },
}

/** The sizes to render. Every scene must be checked in every size listed here. */
export const formats: Record<string, { width: number; height: number; file: string }> = {
  Wide: { width: 1920, height: 1080, file: '' }, // YouTube, websites, desktop feeds
  Tall: { width: 1080, height: 1350, file: '-4x5' }, // LinkedIn, Instagram and X feeds on a phone
  // Story: { width: 1080, height: 1920, file: '-9x16' }, // Reels, Shorts, TikTok
}

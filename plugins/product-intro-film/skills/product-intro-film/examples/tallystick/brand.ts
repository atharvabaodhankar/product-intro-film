import { loadFont as bagel } from '@remotion/google-fonts/BagelFatOne'
import { loadFont as mono } from '@remotion/google-fonts/DMMono'
import { loadFont as figtree } from '@remotion/google-fonts/Figtree'

// The same three faces as the site
export const display = bagel('normal', { weights: ['400'], subsets: ['latin'] }).fontFamily
export const sans = figtree('normal', {
  weights: ['500', '600', '700', '800'],
  subsets: ['latin', 'latin-ext'],
}).fontFamily
export const code = mono('normal', { weights: ['400', '500'], subsets: ['latin'] }).fontFamily

/** Flavors, from web/app/styles/base.css */
export const C = {
  blueberry: '#1b1464',
  deep: '#120d3b',
  cherry: '#d9184a',
  mango: '#ffc247',
  mangoSoft: '#ffe1a1',
  mint: '#a9f0d8',
  ice: '#bfe8ff',
  lychee: '#ffc9d7',
  white: '#ffffff',
  muted: '#544e86',
  good: '#0b6b50',
  goodTint: '#d3f8ea',
  bad: '#c0143f',
  badTint: '#ffe1e8',
  stick: '#c98a45',
  empty: '#d9e2ec',
}
export const FLAVORS = ['#e11d4b', '#ffc9d7', '#19b88a', '#3c9dff', '#ff7a3d', '#1b1464']

/** Real fingerprints (SHA-256) of the two versions of the quote shown in the film */
export const QUOTE = {
  original: 'Quote 2041: Website redesign. Total ₹14,000.',
  changed: 'Quote 2041: Website redesign. Total ₹40,000.',
  hash: '0x149a9dc4a806f21efa8ab9d495f232cd8fd72e847126dbc960a99c4ae65be8df',
  changedHash: '0xa45079a6ac775de3f0c26ecac228b04924b395316565c7405f4e44e7ac156217',
}

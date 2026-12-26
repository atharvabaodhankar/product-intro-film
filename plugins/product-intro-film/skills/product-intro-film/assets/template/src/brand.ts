/**
 * Everything that makes the film look and move like this product and no other.
 * Take the values from the product's own code (CSS variables, theme file, design tokens, logo file),
 * not from memory and not from taste. See references/brand.md in the skill.
 */
import { loadFont as loadDisplay } from '@remotion/google-fonts/SpaceGrotesk'
import { loadFont as loadSans } from '@remotion/google-fonts/Inter'
import { loadFont as loadCode } from '@remotion/google-fonts/JetBrainsMono'

// PLACEHOLDER FACES: use the product's own. Load only the weights the film uses; each one is a download.
export const display = loadDisplay('normal', { weights: ['700'], subsets: ['latin'] }).fontFamily
export const sans = loadSans('normal', { weights: ['500', '600', '700'], subsets: ['latin'] }).fontFamily
export const code = loadCode('normal', { weights: ['400', '500'], subsets: ['latin'] }).fontFamily

/** PLACEHOLDER PALETTE: the product's colors, under the names the product gives them */
export const P = {
  paper: '#f4f1ea',
  night: '#16161d',
  fog: '#6b6b76',
  cobalt: '#3d5afe',
  white: '#ffffff',
  moss: '#0b6b50',
  ember: '#c0143f',
}

/**
 * The job each color does in the film. The helpers and the starter scenes use these role names, so keep the
 * names and point them at the palette. Add roles the film needs; a brand with one accent has one accent.
 */
export const C = {
  ground: P.paper, // the calm background most scenes sit on
  ink: P.night, // text on the ground
  muted: P.fog,
  accent: P.cobalt, // the one color that means "this product"
  onAccent: P.white,
  dark: P.night, // the ground for the problem, code, and contrast scenes
  onDark: P.white,
  card: P.white,
  good: P.moss,
  bad: P.ember,
}

/**
 * How the product moves. `pace` stretches every move (1.15 is calmer, 0.9 is quicker).
 * `bounce` scales overshoot: 0 for products that must feel exact (finance, security, health, anything
 * whose own guidelines say nothing bounces), 1 for friendly ones, up to 1.4 for toys and games.
 */
export const feel = { pace: 1, bounce: 0.6 }

/** The product's own easing curve, if its CSS has one (a cubic-bezier); otherwise a plain in-and-out */
export const curve: [number, number, number, number] = [0.65, 0, 0.35, 1]

/**
 * The corner radius for a shape, given its shorter side in pixels. A product with proportional corners
 * returns a share of the side; one with fixed corners (say 4px on a site) returns that, scaled up about
 * three times for video: `() => 12`.
 */
export const corner = (side: number) => side * 0.22

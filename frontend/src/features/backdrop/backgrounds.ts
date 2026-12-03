import pizza from '@/assets/backgrounds/pizza.webp'
import pizzaSm from '@/assets/backgrounds/pizza-sm.webp'
import grill from '@/assets/backgrounds/grill.webp'
import grillSm from '@/assets/backgrounds/grill-sm.webp'
import salmon from '@/assets/backgrounds/salmon.webp'
import salmonSm from '@/assets/backgrounds/salmon-sm.webp'

export interface Backdrop {
  key: string
  /** 1920px wide, for screens from `md` up */
  src: string
  /** 1080px wide, for phones (they never download `src`) */
  small: string
  /** Arabic name (alt text / credits) */
  name: string
  /** mirror horizontally so the food sits away from the text side (right, RTL) */
  flip: boolean
}

/** Photos from Unsplash (Unsplash License: free to use), re-encoded as WebP (q72 / q66). */
export const BACKDROPS: readonly Backdrop[] = [
  { key: 'pizza', src: pizza, small: pizzaSm, name: 'بيتزا', flip: true },
  { key: 'grill', src: grill, small: grillSm, name: 'مشويات', flip: false },
  { key: 'salmon', src: salmon, small: salmonSm, name: 'سلمون', flip: false },
]

/** How long each photo stays before the next one fades in. */
export const ROTATE_MS = 9000

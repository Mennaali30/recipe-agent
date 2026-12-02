import pizza from '@/assets/backgrounds/pizza.webp'
import pizzaSm from '@/assets/backgrounds/pizza-sm.webp'
import pizzaThumb from '@/assets/backgrounds/pizza-thumb.webp'
import grill from '@/assets/backgrounds/grill.webp'
import grillSm from '@/assets/backgrounds/grill-sm.webp'
import grillThumb from '@/assets/backgrounds/grill-thumb.webp'
import salmon from '@/assets/backgrounds/salmon.webp'
import salmonSm from '@/assets/backgrounds/salmon-sm.webp'
import salmonThumb from '@/assets/backgrounds/salmon-thumb.webp'

export interface Backdrop {
  key: string
  /** 1920px wide, for screens from `md` up */
  src: string
  /** 1080px wide, for phones (they never download `src`) */
  small: string
  /** 240px wide, for the picker dots */
  thumb: string
  /** Arabic name, for the picker and the credit line */
  name: string
  /** mirror horizontally so the food sits away from the text side (right, RTL) */
  flip: boolean
}

/** Photos from Unsplash (Unsplash License: free to use), re-encoded as WebP (q72 / q66). */
export const BACKDROPS: readonly Backdrop[] = [
  { key: 'pizza', src: pizza, small: pizzaSm, thumb: pizzaThumb, name: 'بيتزا', flip: true },
  { key: 'grill', src: grill, small: grillSm, thumb: grillThumb, name: 'مشويات', flip: false },
  { key: 'salmon', src: salmon, small: salmonSm, thumb: salmonThumb, name: 'سلمون', flip: false },
]

/** How long each photo stays before the next one fades in. */
export const ROTATE_MS = 9000

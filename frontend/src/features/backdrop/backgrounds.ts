import pizza from '@/assets/backgrounds/pizza.webp'
import grill from '@/assets/backgrounds/grill.webp'
import salmon from '@/assets/backgrounds/salmon.webp'

export interface Backdrop {
  key: string
  src: string
  /** Arabic name, for the picker and the credit line */
  name: string
  /** mirror horizontally so the food sits away from the text side (right, RTL) */
  flip: boolean
}

/** Photos from Unsplash (Unsplash License: free to use). */
export const BACKDROPS: readonly Backdrop[] = [
  { key: 'pizza', src: pizza, name: 'بيتزا', flip: true },
  { key: 'grill', src: grill, name: 'مشويات', flip: false },
  { key: 'salmon', src: salmon, name: 'سلمون', flip: false },
]

/** How long each photo stays before the next one fades in. */
export const ROTATE_MS = 9000

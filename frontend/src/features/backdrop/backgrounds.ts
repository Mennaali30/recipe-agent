import pizza from '@/assets/backgrounds/pizza.webp'
import pizzaSm from '@/assets/backgrounds/pizza-sm.webp'
import grill from '@/assets/backgrounds/grill.webp'
import grillSm from '@/assets/backgrounds/grill-sm.webp'
import salmon from '@/assets/backgrounds/salmon.webp'
import salmonSm from '@/assets/backgrounds/salmon-sm.webp'
import salad from '@/assets/backgrounds/salad.webp'
import saladSm from '@/assets/backgrounds/salad-sm.webp'
import waraq from '@/assets/backgrounds/waraq.webp'
import waraqSm from '@/assets/backgrounds/waraq-sm.webp'
import roulade from '@/assets/backgrounds/roulade.webp'
import rouladeSm from '@/assets/backgrounds/roulade-sm.webp'

export interface Backdrop {
  key: string
  /** 1920x1200, for screens from `md` up */
  src: string
  /** for phones (they never download `src`) */
  small: string
  /** Arabic name (alt text / credits) */
  name: string
  /** mirror horizontally so the food sits away from the text side (right, RTL) */
  flip: boolean
}

/**
 * The rotating background photos, alternating warm and fresh dishes.
 * pizza / grill / salmon: Unsplash (Unsplash License). salad / waraq / roulade: chosen from
 * Pinterest by the team (portrait originals; the desktop files are an attention crop, upscaled).
 */
export const BACKDROPS: readonly Backdrop[] = [
  { key: 'pizza', src: pizza, small: pizzaSm, name: 'بيتزا', flip: true },
  { key: 'salad', src: salad, small: saladSm, name: 'سلطة خضرا', flip: false },
  { key: 'grill', src: grill, small: grillSm, name: 'مشويات', flip: false },
  { key: 'waraq', src: waraq, small: waraqSm, name: 'ورق عنب', flip: false },
  { key: 'salmon', src: salmon, small: salmonSm, name: 'سلمون', flip: false },
  { key: 'roulade', src: roulade, small: rouladeSm, name: 'رولي لحمة', flip: false },
]

/** How long each photo stays before the next one fades in. */
export const ROTATE_MS = 9000

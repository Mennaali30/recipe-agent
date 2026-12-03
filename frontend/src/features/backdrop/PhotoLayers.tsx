import type { CSSProperties } from 'react'
import { cn } from '@/lib/cn'
import { useBackdropStore } from './backdropStore'
import { BACKDROPS } from './backgrounds'

type PhotoLayersProps = {
  /** brightness of the photo (0-1): the approved values are 0.7 for the page, 0.78 for the hero */
  dim: number
}

const n = BACKDROPS.length

/**
 * All photos stacked; the active one fades in (crossfade) and slowly zooms (Ken Burns).
 * Only the current, previous (still fading out) and next (preloading) layers have an image,
 * so the browser downloads 3 photos up front instead of all of them.
 */
export function PhotoLayers({ dim }: PhotoLayersProps) {
  const index = useBackdropStore((s) => s.index)
  const live = (i: number) => i === index || i === (index + 1) % n || i === (index - 1 + n) % n
  return (
    <>
      {BACKDROPS.map((b, i) => (
        <div
          key={b.key}
          aria-hidden
          className={cn(
            'absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-1800 ease-out',
            // phones get the 1080px file; the browser only downloads the image its rule matches
            'bg-(image:--bg-small) md:bg-(image:--bg-large)',
            i === index ? 'animate-kenburns opacity-100' : 'opacity-0',
          )}
          style={
            {
              '--bg-small': live(i) ? `url(${b.small})` : 'none',
              '--bg-large': live(i) ? `url(${b.src})` : 'none',
              transform: b.flip ? 'scaleX(-1)' : undefined,
              filter: `brightness(${dim}) saturate(0.92)`,
            } as CSSProperties
          }
        />
      ))}
    </>
  )
}

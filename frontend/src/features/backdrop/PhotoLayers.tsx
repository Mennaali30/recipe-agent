import type { CSSProperties } from 'react'
import { cn } from '@/lib/cn'
import { useBackdropStore } from './backdropStore'
import { BACKDROPS } from './backgrounds'

type PhotoLayersProps = {
  /** brightness of the photo, 0-1 or a CSS variable such as `var(--mk-photo-dim)` (per theme) */
  dim: number | string
  /** slow Ken Burns zoom on the active photo (only where the photo is clearly visible) */
  zoom?: boolean
}

const n = BACKDROPS.length

/**
 * All photos stacked; the active one fades in (crossfade), optionally with a slow zoom.
 * Only the current, previous (still fading out) and next (preloading) layers have an image,
 * so the browser downloads 3 photos up front instead of all of them.
 *
 * The dimming is one static black layer on top, not a CSS filter on the moving layers
 * (a filter there costs an extra full-size GPU pass on every frame).
 */
export function PhotoLayers({ dim, zoom = false }: PhotoLayersProps) {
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
            // phones get the small file; the browser only downloads the image its rule matches
            'bg-(image:--bg-small) md:bg-(image:--bg-large)',
            i === index ? 'opacity-100' : 'opacity-0',
            i === index && zoom && 'animate-kenburns',
          )}
          style={
            {
              '--bg-small': live(i) ? `url(${b.small})` : 'none',
              '--bg-large': live(i) ? `url(${b.src})` : 'none',
              transform: b.flip ? 'scaleX(-1)' : undefined,
            } as CSSProperties
          }
        />
      ))}
      <div
        aria-hidden
        className="absolute inset-0 bg-black"
        style={{ opacity: typeof dim === 'number' ? 1 - dim : `calc(1 - ${dim})` }}
      />
    </>
  )
}

import type { CSSProperties } from 'react'
import { cn } from '@/lib/cn'
import { useBackdropStore } from './backdropStore'
import { BACKDROPS } from './backgrounds'

type PhotoLayersProps = {
  /** brightness of the photo (0-1): the approved values are 0.7 for the page, 0.78 for the hero */
  dim: number
}

/** All photos stacked; the active one fades in (crossfade) and slowly zooms (Ken Burns). */
export function PhotoLayers({ dim }: PhotoLayersProps) {
  const index = useBackdropStore((s) => s.index)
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
              '--bg-small': `url(${b.small})`,
              '--bg-large': `url(${b.src})`,
              transform: b.flip ? 'scaleX(-1)' : undefined,
              filter: `brightness(${dim}) saturate(0.92)`,
            } as CSSProperties
          }
        />
      ))}
    </>
  )
}

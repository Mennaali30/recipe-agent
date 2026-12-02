import { PhotoLayers } from './PhotoLayers'

/**
 * Sharp photo for a full-bleed hero section. Put it as the first child of a
 * `relative isolate overflow-hidden` section. Dark warm gradient on the text side (right, RTL).
 */
export function HeroBackdrop() {
  return (
    <>
      <div
        aria-hidden
        className="absolute -inset-16 -z-20"
        style={{
          transform:
            'translate3d(calc(var(--mk-mx, 0px) * 2.2), calc(var(--mk-my, 0px) * 2.2 + var(--mk-sy, 0px) * -1.6), 0) scale(1.08)',
          willChange: 'transform',
        }}
      >
        <PhotoLayers dim={0.78} />
      </div>
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            'linear-gradient(270deg, rgb(22 14 7 / .9) 0%, rgb(22 14 7 / .72) 34%, rgb(22 14 7 / .25) 62%, rgb(22 14 7 / .05) 100%), linear-gradient(180deg, rgb(22 14 7 / .35) 0%, transparent 30%, transparent 70%, rgb(22 14 7 / .55) 100%)',
        }}
      />
    </>
  )
}

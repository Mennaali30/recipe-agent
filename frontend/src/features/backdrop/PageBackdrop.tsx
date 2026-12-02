import { PhotoLayers } from './PhotoLayers'

/**
 * Fixed full-page food photo behind everything, with a veil in the page colour so
 * content stays readable. Moves a little with the mouse and scroll (useParallax).
 */
export function PageBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div
        className="absolute -inset-12"
        style={{
          transform:
            'translate3d(var(--mk-mx, 0px), calc(var(--mk-my, 0px) + var(--mk-sy, 0px)), 0) scale(1.06)',
          willChange: 'transform',
        }}
      >
        <PhotoLayers dim={0.7} />
      </div>
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(130% 90% at 50% 40%, color-mix(in oklab, var(--mk-bg) calc(var(--mk-veil) - 10%), transparent) 0%, color-mix(in oklab, var(--mk-bg) var(--mk-veil), transparent) 60%, color-mix(in oklab, var(--mk-bg) calc(var(--mk-veil) + 12%), transparent) 100%)',
        }}
      />
    </div>
  )
}

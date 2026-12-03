import { useBackdropStore } from './backdropStore'
import { ROTATE_MS } from './backgrounds'

/**
 * A saffron light with a fading tail that travels around the edge of its (rounded, `relative`)
 * parent: one lap per background photo, restarting when the photo changes.
 *
 * GPU only: a conic gradient spins (transform) behind a static mask shaped like the edge, so
 * nothing is repainted per frame. Hidden for reduced motion.
 *
 * @example <section className="relative rounded-card"><BorderBeam />…</section>
 */
export function BorderBeam() {
  const photo = useBackdropStore((s) => s.index)
  const lap = { animation: `mk-orbit ${ROTATE_MS}ms linear both` }
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] motion-reduce:hidden"
    >
      {/* soft glow on the inner side of the edge (blurred once, then only rotated) */}
      <span className="absolute inset-0 beam-ring rounded-[inherit] beam-ring-wide opacity-70">
        <span
          key={photo}
          className="absolute top-1/2 left-1/2 aspect-square w-[170%] blur-md beam-light"
          style={lap}
        />
      </span>
      {/* the crisp 2px light */}
      <span className="absolute inset-0 beam-ring rounded-[inherit]">
        <span
          key={photo}
          className="absolute top-1/2 left-1/2 aspect-square w-[170%] beam-light"
          style={lap}
        />
      </span>
    </span>
  )
}

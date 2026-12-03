/**
 * A calm, static finish for a rounded photo hero: a 1px inner hairline so the frame reads as
 * one clean object, and a soft saffron highlight along the top edge that fades at both ends.
 * No animation. Place it inside a `relative` hero with rounded corners.
 *
 * @example <section className="relative rounded-card"><HeroBackdrop /><HeroEdge />…</section>
 */
export function HeroEdge() {
  return (
    <>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] ring-1 ring-white/10 ring-inset"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-[12%] top-0 z-10 h-px bg-linear-to-r from-transparent via-[#F6CF83]/60 to-transparent"
      />
    </>
  )
}

import { Link } from 'react-router'
import { Wrench } from 'lucide-react'

/**
 * Development only. When the backend runs with RECIPE_DEV_MAIL=1 (or with the mock API),
 * it returns the link it would have emailed; this shows it so the flow can be tested
 * without a mailbox. Renders nothing in production builds.
 */
export function DevLinkNotice({ link }: { link: string | null | undefined }) {
  if (!import.meta.env.DEV || !link) return null
  let to = link
  try {
    const url = new URL(link)
    to = `${url.pathname}${url.search}`
  } catch {
    // not an absolute URL: use it as is
  }
  return (
    <div className="flex items-center gap-2 rounded-2xl border border-dashed border-primary/50 bg-primary/8 p-3 text-[13px]">
      <Wrench className="size-4 shrink-0 text-primary-ink" aria-hidden />
      <span className="text-muted">وضع التطوير: اللينك اللي كان هيتبعت بالإيميل</span>
      <Link
        to={to}
        className="ms-auto font-semibold text-primary-ink underline-offset-4 hover:underline"
      >
        افتحه
      </Link>
    </div>
  )
}

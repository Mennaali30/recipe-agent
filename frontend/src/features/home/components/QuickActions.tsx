import { Link } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import { NAV_ITEMS } from '@/features/shell'

// Home and account are not "actions"
const ACTIONS = NAV_ITEMS.filter((i) => i.to !== '/' && i.to !== '/profile')

/** One card per area of the app. */
export function QuickActions() {
  return (
    <section aria-labelledby="quick-actions" className="flex flex-col gap-3">
      <h2 id="quick-actions" className="text-xl font-semibold">
        عايز تعمل إيه؟
      </h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {ACTIONS.map(({ to, label, description, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="group flex items-start gap-3 rounded-card p-4 glass transition hover:-translate-y-0.5 hover:border-primary/50"
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary/14 text-primary-ink transition group-hover:bg-primary group-hover:text-on-primary">
              <Icon className="size-5" aria-hidden />
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="font-display text-lg font-semibold">{label}</span>
              <span className="text-[13px] leading-relaxed text-muted">{description}</span>
            </span>
            <ArrowLeft
              className="mt-1 size-4 shrink-0 text-muted transition group-hover:-translate-x-1 group-hover:text-primary-ink"
              aria-hidden
            />
          </Link>
        ))}
      </div>
    </section>
  )
}

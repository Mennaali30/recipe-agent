import { useLocation } from 'react-router'
import { NAV_ITEMS } from '../navigation'

/** The nav item for a path: exact match, else the longest prefix (/recipes/123 -> الوصفات). */
function itemFor(pathname: string) {
  return (
    NAV_ITEMS.find((i) => i.to === pathname) ??
    NAV_ITEMS.filter((i) => i.to !== '/' && pathname.startsWith(i.to)).sort(
      (a, b) => b.to.length - a.to.length,
    )[0]
  )
}

/** "Where am I": the current page's icon, name and one-line description, for the top bar. */
export function PageTitle({ compact }: { compact: boolean }) {
  const { pathname } = useLocation()
  const item = itemFor(pathname)
  if (!item) return null
  const Icon = item.icon

  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/14 text-primary-ink">
        <Icon className="size-4.5" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm leading-tight font-semibold">{item.label}</p>
        <p
          className={
            'grid text-xs text-muted transition-[grid-template-rows,opacity] duration-300 ' +
            (compact ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100')
          }
        >
          <span className="truncate overflow-hidden">{item.description}</span>
        </p>
      </div>
    </div>
  )
}

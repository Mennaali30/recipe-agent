import { NavLink } from 'react-router'
import { cn } from '@/lib/cn'
import { NAV_SECTIONS } from '../navigation'

/** The full navigation list, grouped by section. Used by the sidebar and the phone menu. */
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="أقسام التطبيق" className="flex flex-col gap-5">
      {NAV_SECTIONS.map((section) => ({
        ...section,
        items: section.items.filter((i) => i.inMenu !== false),
      }))
        .filter((section) => section.items.length > 0)
        .map((section) => (
          <div key={section.title ?? 'main'} className="flex flex-col gap-1">
            {section.title && (
              <p className="px-3 pb-1 text-xs font-semibold tracking-wide text-muted">
                {section.title}
              </p>
            )}
            {section.items.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium transition',
                    isActive
                      ? 'bg-primary text-on-primary shadow-soft'
                      : 'text-fg/80 hover:bg-surface-2/80 hover:text-fg',
                  )
                }
              >
                <Icon className="size-5 shrink-0" aria-hidden />
                {label}
              </NavLink>
            ))}
          </div>
        ))}
    </nav>
  )
}

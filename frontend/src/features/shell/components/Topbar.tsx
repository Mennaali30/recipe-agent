import { Link } from 'react-router'
import { Menu } from 'lucide-react'
import { IconButton, Logo } from '@/components/ui'
import { ROTATE_MS, useBackdropStore } from '@/features/backdrop'
import { useScrolled } from '@/hooks'
import { cn } from '@/lib/cn'
import { AccountMenu } from './AccountMenu'
import { PageTitle } from './PageTitle'
import { QuickAsk } from './QuickAsk'

/**
 * The top bar, three columns with the logo in the exact centre:
 * - start: where you are (page icon, name, one line) on desktop; the menu button on phones
 * - centre: the logo, steam rising from the pot
 * - end: "اسأل مطبخك" (Ctrl+K) and the account menu (email, حسابي, theme, log out)
 * It condenses once you scroll, and a thin saffron line counts down to the next photo.
 */
export function Topbar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const scrolled = useScrolled(24)
  const photo = useBackdropStore((s) => s.index)

  return (
    <header
      className={cn(
        'sticky top-4 z-20 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 rounded-card px-3 glass transition-[padding,box-shadow] duration-300',
        scrolled ? 'py-1.5 shadow-[0_14px_40px_-18px_rgb(0_0_0/.45)]' : 'py-2.5',
      )}
    >
      <div className="flex min-w-0 items-center">
        <IconButton label="افتح القايمة" onClick={onOpenMenu} className="lg:hidden">
          <Menu />
        </IconButton>
        <span className="hidden min-w-0 lg:block">
          <PageTitle compact={scrolled} />
        </span>
      </div>

      <Link
        to="/"
        aria-label="مطبخك، الرئيسية"
        className="justify-self-center rounded-xl transition hover:opacity-95"
      >
        <span className="hidden sm:block">
          <Logo animated compact={scrolled} />
        </span>
        <span className="block sm:hidden">
          <Logo withText={false} animated />
        </span>
      </Link>

      <div className="flex items-center justify-end gap-2">
        <QuickAsk />
        <AccountMenu />
      </div>

      {/* countdown to the next background photo (the photos rotate on their own) */}
      <span
        key={photo}
        aria-hidden
        className="pointer-events-none absolute inset-x-6 bottom-0 h-0.5 origin-right rounded-full bg-linear-to-l from-primary/0 via-primary/70 to-primary/0 motion-reduce:hidden"
        style={{ animation: `mk-fill ${ROTATE_MS}ms linear both` }}
      />
    </header>
  )
}

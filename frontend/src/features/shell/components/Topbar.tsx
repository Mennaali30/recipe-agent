import { Link } from 'react-router'
import { Menu } from 'lucide-react'
import { IconButton, Logo } from '@/components/ui'
import { UserMenu } from '@/features/auth'
import { ThemeToggle } from '@/features/theme'

/**
 * Top bar in three columns so the logo sits in the exact centre:
 * menu button (small screens) on the start side, logo in the middle, theme + user on the end.
 * The background photos keep rotating on their own; there is no picker here.
 */
export function Topbar({ onOpenMenu }: { onOpenMenu: () => void }) {
  return (
    <header className="sticky top-4 z-20 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 rounded-card px-3 py-2.5 glass">
      <div className="flex items-center">
        <IconButton label="افتح القايمة" onClick={onOpenMenu} className="lg:hidden">
          <Menu />
        </IconButton>
      </div>
      <Link
        to="/"
        aria-label="مطبخك، الرئيسية"
        className="justify-self-center rounded-xl transition hover:opacity-90"
      >
        {/* full logo from sm up, the mark alone on phones (wrappers, so Logo's own
            inline-flex can't override `hidden`) */}
        <span className="hidden sm:block">
          <Logo />
        </span>
        <span className="block sm:hidden">
          <Logo withText={false} />
        </span>
      </Link>
      <div className="flex items-center justify-end gap-2">
        {/* under 400px there is no room beside the centred logo: it moves to the menu */}
        <span className="hidden min-[400px]:block">
          <ThemeToggle />
        </span>
        <UserMenu />
      </div>
    </header>
  )
}

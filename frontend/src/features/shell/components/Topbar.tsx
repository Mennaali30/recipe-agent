import { Link } from 'react-router'
import { Menu } from 'lucide-react'
import { IconButton, Logo } from '@/components/ui'
import { UserMenu } from '@/features/auth'
import { BackdropPicker } from '@/features/backdrop'
import { ThemeToggle } from '@/features/theme'

/** Top bar: menu button + logo on small screens; photo picker, theme and user on the end side. */
export function Topbar({ onOpenMenu }: { onOpenMenu: () => void }) {
  return (
    <header className="sticky top-4 z-20 flex items-center gap-3 rounded-card px-3 py-2.5 glass">
      <IconButton label="افتح القايمة" onClick={onOpenMenu} className="lg:hidden">
        <Menu />
      </IconButton>
      <Link to="/" className="lg:hidden" aria-label="مطبخك، الرئيسية">
        <Logo withText={false} />
      </Link>
      <div className="ms-auto flex items-center gap-2">
        <BackdropPicker className="hidden md:flex" />
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  )
}

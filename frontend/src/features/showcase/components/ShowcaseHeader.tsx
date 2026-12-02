import { Logo } from '@/components/ui'
import { UserMenu } from '@/features/auth'
import { BackdropPicker } from '@/features/backdrop'
import { ThemeToggle } from '@/features/theme'

export function ShowcaseHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-line/70 bg-bg/70 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Logo />
        <div className="flex items-center gap-2.5">
          <BackdropPicker className="hidden sm:flex" />
          <ThemeToggle />
          <UserMenu />
        </div>
      </div>
    </header>
  )
}

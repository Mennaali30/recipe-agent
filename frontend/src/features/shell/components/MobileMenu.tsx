import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { IconButton } from '@/components/ui'
import { AccountCard } from './AccountCard'
import { SidebarNav } from './SidebarNav'
import { SignOutButton } from './SignOutButton'

type MobileMenuProps = {
  open: boolean
  onClose: () => void
}

/**
 * Phone / tablet navigation drawer, built on the native <dialog> (focus trap, Esc to close
 * and a backdrop come for free). Clicking the backdrop or a link closes it.
 */
export function MobileMenu({ open, onClose }: MobileMenuProps) {
  const ref = useRef<HTMLDialogElement>(null)

  // keep the DOM dialog in line with `open`
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-label="القايمة"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="ms-auto me-0 h-dvh max-h-dvh w-[min(20rem,85vw)] max-w-none rounded-none rounded-s-card border-y-0 border-e-0 border-line bg-surface p-0 text-fg shadow-soft backdrop:bg-black/50 lg:hidden"
    >
      <div className="flex h-full flex-col gap-6 p-4">
        <div className="flex items-start justify-between gap-2">
          <AccountCard onNavigate={onClose} />
          <IconButton label="اقفل القايمة" onClick={onClose}>
            <X />
          </IconButton>
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">
          <SidebarNav onNavigate={onClose} />
          <SignOutButton />
        </div>
      </div>
    </dialog>
  )
}

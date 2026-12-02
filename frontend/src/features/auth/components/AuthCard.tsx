import type { ReactNode } from 'react'
import { Card } from '@/components/ui'

type AuthCardProps = {
  title: string
  subtitle?: ReactNode
  /** page <title> */
  pageTitle: string
  children: ReactNode
  /** links under the card ("don't have an account?") */
  footer?: ReactNode
}

/** The glass card that holds one account form. */
export function AuthCard({ title, subtitle, pageTitle, children, footer }: AuthCardProps) {
  return (
    <>
      <title>{`${pageTitle} · مطبخك`}</title>
      <Card>
        <Card.Body className="gap-6 p-6 sm:p-8">
          <header className="flex flex-col gap-1.5">
            <h1 className="text-[28px] font-bold">{title}</h1>
            {subtitle && <p className="text-muted">{subtitle}</p>}
          </header>
          {children}
        </Card.Body>
      </Card>
      {footer && (
        <div className="mx-auto mt-4 w-fit rounded-full px-5 py-2.5 text-center text-sm glass">
          {footer}
        </div>
      )}
    </>
  )
}

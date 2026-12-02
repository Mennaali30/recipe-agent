import type { ReactNode } from 'react'
import { Card } from '@/components/ui'

/** One titled block of the UI kit preview. */
export function ShowcaseSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <Card.Header>
        <Card.Title>{title}</Card.Title>
      </Card.Header>
      <Card.Body>{children}</Card.Body>
    </Card>
  )
}

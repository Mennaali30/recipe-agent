import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

type CardProps = ComponentProps<'div'> & {
  /** glass = see-through over the photo background (default), solid = opaque surface */
  variant?: 'glass' | 'solid'
}

/**
 * Card container with composable parts.
 *
 * @example
 * <Card>
 *   <Card.Header><Card.Title><Refrigerator />مطبخي</Card.Title></Card.Header>
 *   <Card.Body>...</Card.Body>
 *   <Card.Footer><Button>ضيف</Button></Card.Footer>
 * </Card>
 */
export function Card({ variant = 'glass', className, ...rest }: CardProps) {
  return (
    <div
      className={cn(
        'min-w-0 overflow-hidden rounded-card',
        variant === 'glass' ? 'glass' : 'border border-line bg-surface shadow-soft',
        className,
      )}
      {...rest}
    />
  )
}

function CardHeader({ className, ...rest }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-3 border-b border-line/80 px-5 py-4',
        className,
      )}
      {...rest}
    />
  )
}

/** The card heading: an h2, since every card is a section under the page h1. */
function CardTitle({ className, ...rest }: ComponentProps<'h2'>) {
  return (
    <h2
      className={cn('flex items-center gap-2 text-lg font-semibold [&_svg]:size-5', className)}
      {...rest}
    />
  )
}

function CardBody({ className, ...rest }: ComponentProps<'div'>) {
  return <div className={cn('flex flex-col gap-4 p-5', className)} {...rest} />
}

function CardFooter({ className, ...rest }: ComponentProps<'div'>) {
  return <div className={cn('flex flex-wrap gap-2 px-5 pb-5', className)} {...rest} />
}

Card.Header = CardHeader
Card.Title = CardTitle
Card.Body = CardBody
Card.Footer = CardFooter

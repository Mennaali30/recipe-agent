import { createElement } from 'react'
import { iconOf } from '../zones'

/** The lucide icon that fits an item (milk, eggs, rice...). Picked by identity or name. */
export function ItemIcon({
  identity,
  name,
  className,
}: {
  identity: string
  name: string
  className?: string
}) {
  // createElement with the chosen (static, module-level) icon component
  return createElement(iconOf(identity, name), { className, 'aria-hidden': true })
}

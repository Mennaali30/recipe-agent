import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { PizzaLoader } from './PizzaLoader'

describe('PizzaLoader', () => {
  it('is announced as a status when it has a label', () => {
    render(<PizzaLoader label="بنجهزلك الوصفات" />)
    expect(screen.getByRole('status', { name: 'بنجهزلك الوصفات' })).toBeInTheDocument()
  })

  it('is hidden from screen readers without a label', () => {
    const { container } = render(<PizzaLoader />)
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('draws 8 slices, with ids unique per instance', () => {
    const { container } = render(
      <>
        <PizzaLoader />
        <PizzaLoader />
      </>,
    )
    expect(container.querySelectorAll('.pizza-slice')).toHaveLength(16)
    const ids = [...container.querySelectorAll('[id]')].map((el) => el.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('maps named sizes to pixels', () => {
    const { container } = render(<PizzaLoader size="lg" />)
    expect(container.querySelector('svg')).toHaveAttribute('width', '200')
  })
})

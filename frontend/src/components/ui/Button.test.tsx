import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from './Button'

describe('Button', () => {
  it('is a real button of type "button" by default and handles clicks', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>حفظ</Button>)
    const btn = screen.getByRole('button', { name: 'حفظ' })
    expect(btn).toHaveAttribute('type', 'button')
    await userEvent.click(btn)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('is disabled and busy while loading', async () => {
    const onClick = vi.fn()
    render(
      <Button loading onClick={onClick}>
        دخول
      </Button>,
    )
    const btn = screen.getByRole('button', { name: 'دخول' })
    expect(btn).toBeDisabled()
    expect(btn).toHaveAttribute('aria-busy', 'true')
    await userEvent.click(btn)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('passes native props through', () => {
    render(
      <Button type="submit" form="f1" variant="ghost">
        ابعت
      </Button>,
    )
    const btn = screen.getByRole('button', { name: 'ابعت' })
    expect(btn).toHaveAttribute('type', 'submit')
    expect(btn).toHaveAttribute('form', 'f1')
    expect(btn).toHaveAttribute('data-variant', 'ghost')
  })
})

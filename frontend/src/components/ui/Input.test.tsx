import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Input } from './Input'

describe('Input', () => {
  it('links the label to the input', () => {
    render(<Input label="الإيميل" name="email" />)
    expect(screen.getByLabelText('الإيميل')).toHaveAttribute('name', 'email')
  })

  it('marks the field invalid and describes it with the error', () => {
    render(<Input label="الباسورد" error="قصير" hint="8 حروف على الأقل" />)
    const input = screen.getByLabelText('الباسورد')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('قصير')
    // the hint is replaced by the error
    expect(screen.queryByText('8 حروف على الأقل')).not.toBeInTheDocument()
  })
})
